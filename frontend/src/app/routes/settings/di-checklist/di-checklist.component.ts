import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  CreateDiChecklistItem,
  DiChecklistItem,
  DiChecklistItemQuery,
  DiChecklistItemsService,
  PERMISSIONS,
  SessionService,
  UpdateDiChecklistItem,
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
  private readonly service = inject(DiChecklistItemsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly session = inject(SessionService);
  private readonly queryClient = inject(QueryClient);

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.CREATE),
  );
  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.DI_CHECKLIST_ITEMS.DELETE),
  );

  readonly filterQ = signal('');
  readonly filterGroupType = signal<string | undefined>(undefined);
  readonly filterCritical = signal<boolean | undefined>(undefined);
  readonly filterShowInactive = signal(false);

  readonly filters = computed(() => {
    const query: DiChecklistItemQuery = {};
    const q = this.filterQ().trim();
    if (q) query.q = q;
    const groupType = this.filterGroupType();
    if (groupType) query.group_type = groupType;
    const critical = this.filterCritical();
    if (critical !== undefined) query.is_critical = critical;
    if (this.filterShowInactive()) query.show_inactive = true;
    return query;
  });

  readonly itemsQuery = injectDiChecklistItemsListQuery(() => this.filters());

  /** Unfiltered list for stable filter/datalist options (legacy groupTypes() behavior). */
  readonly metaItemsQuery = injectDiChecklistItemsListQuery(() => ({}));

  readonly items = computed(() => this.itemsQuery.data() ?? []);

  readonly totalCount = computed(() => this.items().length);

  readonly criticalCount = computed(() => this.items().filter((item) => item.is_critical).length);

  readonly groupTypeOptions = computed(() => {
    const types = new Set<string>();
    for (const item of this.metaItemsQuery.data() ?? []) {
      if (item.group_type) {
        types.add(item.group_type);
      }
    }
    return Array.from(types).sort();
  });

  readonly categoryOptions = computed(() => {
    const categories = new Set<string>();
    for (const item of this.metaItemsQuery.data() ?? []) {
      categories.add(item.category);
    }
    return Array.from(categories).sort();
  });

  readonly groupedItems = computed(() => {
    const groups = new Map<string, DiChecklistItem[]>();
    for (const item of this.items()) {
      const key = item.category;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    }
    return Array.from(groups.entries()).map(([category, list]) => ({ category, list }));
  });

  readonly listErrorMessage = computed(() =>
    mutationErrorMessage(this.itemsQuery.error(), 'Gagal memuat data checklist'),
  );

  readonly emptyListMessage = computed(() =>
    this.canCreate()
      ? 'Master data belum di-setup. Jalankan pnpm prisma db seed di backend atau tambah item baru.'
      : 'Belum ada item checklist. Hubungi admin untuk setup master data.',
  );

  addForm = this.fb.nonNullable.group({
    category: ['', [Validators.required]],
    name: ['', [Validators.required]],
    description: [''],
    group_type: [''],
    is_critical: [false],
  });

  editForm = this.fb.nonNullable.group({
    category: ['', [Validators.required]],
    name: ['', [Validators.required]],
    description: [''],
    group_type: [''],
    is_critical: [false],
  });

  editingItem = signal<DiChecklistItem | null>(null);
  editModalVisible = signal(false);

  private invalidate(): void {
    this.queryClient.invalidateQueries({ queryKey: ['di-checklist-items'] });
  }

  readonly createMutation = injectMutation(() => ({
    mutationFn: () => {
      const raw = this.addForm.getRawValue();
      const payload: CreateDiChecklistItem = {
        category: raw.category,
        name: raw.name,
        description: raw.description || undefined,
        group_type: raw.group_type || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.service.create(payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist berhasil ditambahkan');
      this.addForm.reset({ is_critical: false });
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menambahkan item'));
    },
  }));

  readonly updateMutation = injectMutation(() => ({
    mutationFn: () => {
      const item = this.editingItem();
      if (!item) throw new Error('No item selected');
      const raw = this.editForm.getRawValue();
      const payload: UpdateDiChecklistItem = {
        category: raw.category,
        name: raw.name,
        description: raw.description || undefined,
        group_type: raw.group_type || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.service.update(item.id, payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist berhasil diperbarui');
      this.editModalVisible.set(false);
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memperbarui item'));
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.service.delete(id)),
    onSuccess: () => {
      this.msg.success('Item checklist berhasil dinonaktifkan');
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan item'));
    },
  }));

  readonly restoreMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.service.restore(id)),
    onSuccess: () => {
      this.msg.success('Item checklist berhasil dipulihkan');
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memulihkan item'));
    },
  }));

  applyFilters(): void {
    this.invalidate();
  }

  resetFilters(): void {
    this.filterQ.set('');
    this.filterGroupType.set(undefined);
    this.filterCritical.set(undefined);
    this.filterShowInactive.set(false);
    this.invalidate();
  }

  submitAdd(): void {
    if (this.addForm.invalid) {
      Object.values(this.addForm.controls).forEach((c) => {
        c.markAsDirty();
        c.updateValueAndValidity();
      });
      return;
    }
    this.createMutation.mutate();
  }

  openEdit(item: DiChecklistItem): void {
    this.editingItem.set(item);
    this.editForm.patchValue({
      category: item.category,
      name: item.name,
      description: item.description ?? '',
      group_type: item.group_type ?? '',
      is_critical: item.is_critical,
    });
    this.editModalVisible.set(true);
  }

  submitEdit(): void {
    if (this.editForm.invalid) return;
    this.updateMutation.mutate();
  }

  remove(item: DiChecklistItem): void {
    this.deleteMutation.mutate(item.id);
  }

  restore(item: DiChecklistItem): void {
    this.restoreMutation.mutate(item.id);
  }
}
