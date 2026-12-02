import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  CreateDiChecklistCategory,
  CreateDiChecklistItem,
  DiChecklistCategory,
  DiChecklistCategoriesService,
  DiChecklistItem,
  DiChecklistItemQuery,
  DiChecklistItemsService,
  PERMISSIONS,
  SessionService,
  UpdateDiChecklistItem,
  injectDiChecklistCategoriesListQuery,
  injectDiChecklistItemsListQuery,
  mutationErrorMessage,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation, QueryClient } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-di-checklist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './di-checklist.component.html',
  styleUrls: ['./di-checklist.component.less'],
})
export class DiChecklistComponent {
  private readonly categoriesService = inject(DiChecklistCategoriesService);
  private readonly itemsService = inject(DiChecklistItemsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly session = inject(SessionService);
  private readonly queryClient = inject(QueryClient);

  readonly canCategoryCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_CATEGORIES.CREATE),
  );
  readonly canCategoryUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_CATEGORIES.UPDATE),
  );
  readonly canCategoryDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_CATEGORIES.DELETE),
  );
  readonly canItemCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.CREATE),
  );
  readonly canItemUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.UPDATE),
  );
  readonly canItemDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.DELETE),
  );

  readonly showInactiveCategories = signal(false);
  readonly categoryFilters = computed(() => ({
    show_inactive: this.showInactiveCategories() || undefined,
  }));

  readonly selectedCategoryId = signal<number | null>(null);

  readonly categoriesQuery = injectDiChecklistCategoriesListQuery(() => this.categoryFilters());

  readonly categories = computed(() => this.categoriesQuery.data() ?? []);

  readonly filterQ = signal('');
  readonly filterGroupType = signal<string | undefined>(undefined);
  readonly filterCritical = signal<boolean | undefined>(undefined);
  readonly filterShowInactiveItems = signal(false);

  readonly itemFilters = computed(() => {
    const query: DiChecklistItemQuery = {};
    const categoryId = this.selectedCategoryId();
    if (categoryId) query.category_id = categoryId;
    const q = this.filterQ().trim();
    if (q) query.q = q;
    const groupType = this.filterGroupType();
    if (groupType) query.group_type = groupType;
    const critical = this.filterCritical();
    if (critical !== undefined) query.is_critical = critical;
    if (this.filterShowInactiveItems()) query.show_inactive = true;
    return query;
  });

  readonly itemsQuery = injectDiChecklistItemsListQuery(() => this.itemFilters());

  readonly metaItemsQuery = injectDiChecklistItemsListQuery(() => ({}));

  readonly items = computed(() => this.itemsQuery.data() ?? []);

  readonly selectedCategory = computed(() => {
    const id = this.selectedCategoryId();
    if (!id) return null;
    return this.categories().find((c) => c.id === id) ?? null;
  });

  readonly totalItemCount = computed(() => this.items().length);

  readonly criticalCount = computed(() => this.items().filter((item) => item.is_critical).length);

  readonly groupTypeOptions = computed(() => {
    const types = new Set<string>();
    for (const item of this.metaItemsQuery.data() ?? []) {
      if (item.group_type) types.add(item.group_type);
    }
    return Array.from(types).sort();
  });

  readonly listErrorMessage = computed(() =>
    mutationErrorMessage(this.itemsQuery.error(), 'Gagal memuat data checklist'),
  );

  categoryForm = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    sort_order: [null as number | null],
  });

  addItemForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: [''],
    group_type: [''],
    is_critical: [false],
  });

  editCategoryForm = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    sort_order: [null as number | null],
  });

  editItemForm = this.fb.nonNullable.group({
    category_id: [0, [Validators.required]],
    name: ['', [Validators.required]],
    description: [''],
    group_type: [''],
    is_critical: [false],
  });

  editingCategory = signal<DiChecklistCategory | null>(null);
  editCategoryModalVisible = signal(false);

  editingItem = signal<DiChecklistItem | null>(null);
  editItemModalVisible = signal(false);

  constructor() {
    effect(() => {
      const cats = this.categories();
      const selected = this.selectedCategoryId();
      if (cats.length === 0) {
        if (selected !== null) this.selectedCategoryId.set(null);
        return;
      }
      if (selected === null || !cats.some((c) => c.id === selected)) {
        const firstActive = cats.find((c) => c.is_active) ?? cats[0];
        this.selectedCategoryId.set(firstActive.id);
      }
    });
  }

  private invalidateAll(): void {
    this.queryClient.invalidateQueries({ queryKey: ['di-checklist-categories'] });
    this.queryClient.invalidateQueries({ queryKey: ['di-checklist-items'] });
  }

  selectCategory(category: DiChecklistCategory): void {
    this.selectedCategoryId.set(category.id);
  }

  readonly createCategoryMutation = injectMutation(() => ({
    mutationFn: () => {
      const raw = this.categoryForm.getRawValue();
      const payload: CreateDiChecklistCategory = {
        name: raw.name!.trim(),
        description: raw.description?.trim() || undefined,
        ...(raw.sort_order != null ? { sort_order: raw.sort_order } : {}),
      };
      return lastValueFrom(this.categoriesService.create(payload));
    },
    onSuccess: (created) => {
      this.msg.success(`Kategori ${created.code} berhasil ditambahkan`);
      this.categoryForm.reset();
      this.invalidateAll();
      this.selectedCategoryId.set(created.id);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menambahkan kategori'));
    },
  }));

  readonly updateCategoryMutation = injectMutation(() => ({
    mutationFn: () => {
      const cat = this.editingCategory();
      if (!cat) throw new Error('No category selected');
      const raw = this.editCategoryForm.getRawValue();
      return lastValueFrom(
        this.categoriesService.update(cat.id, {
          name: raw.name!.trim(),
          description: raw.description?.trim() || undefined,
          ...(raw.sort_order != null ? { sort_order: raw.sort_order } : {}),
        }),
      );
    },
    onSuccess: () => {
      this.msg.success('Kategori berhasil diperbarui');
      this.editCategoryModalVisible.set(false);
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memperbarui kategori'));
    },
  }));

  readonly deleteCategoryMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.categoriesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Kategori berhasil dinonaktifkan');
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan kategori'));
    },
  }));

  readonly restoreCategoryMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.categoriesService.restore(id)),
    onSuccess: () => {
      this.msg.success('Kategori berhasil dipulihkan');
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal mempulihkan kategori'));
    },
  }));

  readonly createItemMutation = injectMutation(() => ({
    mutationFn: () => {
      const categoryId = this.selectedCategoryId();
      if (!categoryId) throw new Error('Pilih kategori terlebih dahulu');
      const raw = this.addItemForm.getRawValue();
      const payload: CreateDiChecklistItem = {
        category_id: categoryId,
        name: raw.name,
        description: raw.description || undefined,
        group_type: raw.group_type || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.itemsService.create(payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist berhasil ditambahkan');
      this.addItemForm.reset({ is_critical: false });
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menambahkan item'));
    },
  }));

  readonly updateItemMutation = injectMutation(() => ({
    mutationFn: () => {
      const item = this.editingItem();
      if (!item) throw new Error('No item selected');
      const raw = this.editItemForm.getRawValue();
      const payload: UpdateDiChecklistItem = {
        category_id: raw.category_id,
        name: raw.name,
        description: raw.description || undefined,
        group_type: raw.group_type || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.itemsService.update(item.id, payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist berhasil diperbarui');
      this.editItemModalVisible.set(false);
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memperbarui item'));
    },
  }));

  readonly deleteItemMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.itemsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Item checklist berhasil dinonaktifkan');
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan item'));
    },
  }));

  readonly restoreItemMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.itemsService.restore(id)),
    onSuccess: () => {
      this.msg.success('Item checklist berhasil dipulihkan');
      this.invalidateAll();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memulihkan item'));
    },
  }));

  submitCategory(): void {
    if (this.categoryForm.invalid) {
      Object.values(this.categoryForm.controls).forEach((c) => {
        c.markAsDirty();
        c.updateValueAndValidity();
      });
      return;
    }
    this.createCategoryMutation.mutate();
  }

  openEditCategory(category: DiChecklistCategory): void {
    this.editingCategory.set(category);
    this.editCategoryForm.patchValue({
      name: category.name,
      description: category.description ?? '',
      sort_order: category.sort_order,
    });
    this.editCategoryModalVisible.set(true);
  }

  submitEditCategory(): void {
    if (this.editCategoryForm.invalid) return;
    this.updateCategoryMutation.mutate();
  }

  submitAddItem(): void {
    if (!this.selectedCategoryId()) {
      this.msg.warning('Pilih kategori terlebih dahulu');
      return;
    }
    if (this.addItemForm.invalid) {
      Object.values(this.addItemForm.controls).forEach((c) => {
        c.markAsDirty();
        c.updateValueAndValidity();
      });
      return;
    }
    this.createItemMutation.mutate();
  }

  openEditItem(item: DiChecklistItem): void {
    this.editingItem.set(item);
    this.editItemForm.patchValue({
      category_id: item.category_id,
      name: item.name,
      description: item.description ?? '',
      group_type: item.group_type ?? '',
      is_critical: item.is_critical,
    });
    this.editItemModalVisible.set(true);
  }

  submitEditItem(): void {
    if (this.editItemForm.invalid) return;
    this.updateItemMutation.mutate();
  }

  applyItemFilters(): void {
    this.invalidateAll();
  }

  resetItemFilters(): void {
    this.filterQ.set('');
    this.filterGroupType.set(undefined);
    this.filterCritical.set(undefined);
    this.filterShowInactiveItems.set(false);
    this.invalidateAll();
  }
}