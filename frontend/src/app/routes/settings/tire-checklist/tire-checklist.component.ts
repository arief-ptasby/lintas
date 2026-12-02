import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  CreateTireChecklistItem,
  PERMISSIONS,
  SessionService,
  TireChecklistItem,
  TireChecklistItemQuery,
  TireChecklistItemsService,
  UpdateTireChecklistItem,
  injectTireChecklistItemsListQuery,
  mutationErrorMessage,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation, QueryClient } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

const TIRE_POSITIONS = [
  '1R',
  '1L',
  '2LO',
  '2LI',
  '2RI',
  '2RO',
  '3LO',
  '3LI',
  '3RI',
  '3RO',
  '4L',
  '4R',
  '5L',
  '5R',
  '6L',
  '6R',
  'CAD1',
  'CAD2',
  'CAD3',
  'CAD4',
] as const;

const TIRE_COMPONENTS = [
  'Sidewall',
  'Shoulder',
  'Tread',
  'Valve Core',
  'Valve Cap',
  'Velg/Rims',
  'Lug Nut',
  'Tire Pressure',
] as const;

@Component({
  selector: 'app-tire-checklist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './tire-checklist.component.html',
  styleUrls: ['./tire-checklist.component.less'],
})
export class TireChecklistComponent {
  private readonly service = inject(TireChecklistItemsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly session = inject(SessionService);
  private readonly queryClient = inject(QueryClient);

  readonly tirePositionOptions = TIRE_POSITIONS.map((value) => ({ label: value, value }));
  readonly componentOptions = TIRE_COMPONENTS.map((value) => ({ label: value, value }));

  readonly canCreate = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_CHECKLIST_ITEMS.CREATE),
  );
  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_CHECKLIST_ITEMS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_CHECKLIST_ITEMS.DELETE),
  );

  readonly filterQ = signal('');
  readonly filterTirePosition = signal<string | undefined>(undefined);
  readonly filterComponent = signal<string | undefined>(undefined);
  readonly filterShowInactive = signal(false);

  readonly filters = computed(() => {
    const query: TireChecklistItemQuery = {};
    const q = this.filterQ().trim();
    if (q) query.q = q;
    const tirePosition = this.filterTirePosition();
    if (tirePosition) query.tire_position = tirePosition;
    const component = this.filterComponent();
    if (component) query.component = component;
    if (this.filterShowInactive()) query.show_inactive = true;
    return query;
  });

  readonly itemsQuery = injectTireChecklistItemsListQuery(() => this.filters());

  readonly items = computed(() => this.itemsQuery.data() ?? []);

  readonly totalCount = computed(() => this.items().length);

  readonly criticalCount = computed(() => this.items().filter((item) => item.is_critical).length);

  readonly groupedItems = computed(() => {
    const groups = new Map<string, TireChecklistItem[]>();
    for (const item of this.items()) {
      const key = item.tire_position;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    }
    return Array.from(groups.entries())
      .map(([tire_position, list]) => ({
        tire_position,
        axle_position: list[0]?.axle_position ?? 99,
        list,
      }))
      .sort((a, b) => a.axle_position - b.axle_position);
  });

  readonly listErrorMessage = computed(() =>
    mutationErrorMessage(this.itemsQuery.error(), 'Gagal memuat data checklist ban'),
  );

  readonly emptyListMessage = computed(() =>
    this.canCreate()
      ? 'Master data belum di-setup. Jalankan pnpm prisma db seed di backend atau tambah item baru.'
      : 'Belum ada item checklist ban. Hubungi admin untuk setup master data.',
  );

  addForm = this.fb.nonNullable.group({
    tire_position: ['', [Validators.required]],
    component: ['', [Validators.required]],
    description: [''],
    is_critical: [true],
  });

  editForm = this.fb.nonNullable.group({
    tire_position: ['', [Validators.required]],
    component: ['', [Validators.required]],
    description: [''],
    is_critical: [false],
  });

  editingItem = signal<TireChecklistItem | null>(null);
  editModalVisible = signal(false);

  private invalidate(): void {
    this.queryClient.invalidateQueries({ queryKey: ['tire-checklist-items'] });
  }

  readonly createMutation = injectMutation(() => ({
    mutationFn: () => {
      const raw = this.addForm.getRawValue();
      const payload: CreateTireChecklistItem = {
        tire_position: raw.tire_position,
        component: raw.component,
        description: raw.description || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.service.create(payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist ban berhasil ditambahkan');
      this.addForm.reset({ is_critical: true });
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
      const payload: UpdateTireChecklistItem = {
        tire_position: raw.tire_position,
        component: raw.component,
        description: raw.description || undefined,
        is_critical: raw.is_critical,
      };
      return lastValueFrom(this.service.update(item.id, payload));
    },
    onSuccess: () => {
      this.msg.success('Item checklist ban berhasil diperbarui');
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
      this.msg.success('Item berhasil dinonaktifkan');
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menonaktifkan item'));
    },
  }));

  readonly restoreMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.service.restore(id)),
    onSuccess: () => {
      this.msg.success('Item berhasil dipulihkan');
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
    this.filterTirePosition.set(undefined);
    this.filterComponent.set(undefined);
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

  openEdit(item: TireChecklistItem): void {
    this.editingItem.set(item);
    this.editForm.patchValue({
      tire_position: item.tire_position,
      component: item.component,
      description: item.description ?? '',
      is_critical: item.is_critical,
    });
    this.editModalVisible.set(true);
  }

  submitEdit(): void {
    if (this.editForm.invalid) return;
    this.updateMutation.mutate();
  }

  remove(item: TireChecklistItem): void {
    this.deleteMutation.mutate(item.id);
  }

  restore(item: TireChecklistItem): void {
    this.restoreMutation.mutate(item.id);
  }
}
