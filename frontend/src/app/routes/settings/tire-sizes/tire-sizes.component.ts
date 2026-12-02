import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  CreateTireSize,
  PERMISSIONS,
  SessionService,
  TireSize,
  TireSizesService,
  UpdateTireSize,
  injectTireSizesListQuery,
  mutationErrorMessage,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation, QueryClient } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-tire-sizes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './tire-sizes.component.html',
  styleUrls: ['./tire-sizes.component.less'],
})
export class TireSizesComponent {
  private readonly service = inject(TireSizesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly session = inject(SessionService);
  private readonly queryClient = inject(QueryClient);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.TIRE_SIZES.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.TIRE_SIZES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.TIRE_SIZES.DELETE));

  readonly filterShowInactive = signal(false);
  readonly filters = computed(() => ({
    page: 1,
    per_page: 100,
    show_inactive: this.filterShowInactive(),
  }));

  readonly sizesQuery = injectTireSizesListQuery(() => this.filters());
  readonly sizes = computed(() => this.sizesQuery.data()?.data ?? []);

  addForm = this.fb.nonNullable.group({
    dimension: ['', [Validators.required]],
    notes: [''],
  });

  editForm = this.fb.nonNullable.group({
    dimension: ['', [Validators.required]],
    notes: [''],
  });

  editingItem = signal<TireSize | null>(null);
  editModalVisible = signal(false);

  private invalidate(): void {
    this.queryClient.invalidateQueries({ queryKey: ['tire-sizes'] });
  }

  readonly createMutation = injectMutation(() => ({
    mutationFn: () => {
      const raw = this.addForm.getRawValue();
      const payload: CreateTireSize = {
        dimension: raw.dimension,
        notes: raw.notes || undefined,
      };
      return lastValueFrom(this.service.create(payload));
    },
    onSuccess: () => {
      this.msg.success('Ukuran ban berhasil ditambahkan');
      this.addForm.reset();
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menambahkan ukuran ban'));
    },
  }));

  readonly updateMutation = injectMutation(() => ({
    mutationFn: () => {
      const item = this.editingItem();
      if (!item) throw new Error('No item selected');
      const raw = this.editForm.getRawValue();
      const payload: UpdateTireSize = {
        dimension: raw.dimension,
        notes: raw.notes || undefined,
      };
      return lastValueFrom(this.service.update(item.id, payload));
    },
    onSuccess: () => {
      this.msg.success('Ukuran ban berhasil diperbarui');
      this.editModalVisible.set(false);
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memperbarui ukuran ban'));
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.service.delete(id)),
    onSuccess: () => {
      this.msg.success('Ukuran ban berhasil dihapus');
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus ukuran ban'));
    },
  }));

  readonly restoreMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.service.restore(id)),
    onSuccess: () => {
      this.msg.success('Ukuran ban berhasil dipulihkan');
      this.invalidate();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal memulihkan ukuran ban'));
    },
  }));

  submitAdd(): void {
    if (this.addForm.invalid) return;
    this.createMutation.mutate();
  }

  openEdit(item: TireSize): void {
    this.editingItem.set(item);
    this.editForm.patchValue({ dimension: item.dimension, notes: item.notes ?? '' });
    this.editModalVisible.set(true);
  }

  submitEdit(): void {
    if (this.editForm.invalid) return;
    this.updateMutation.mutate();
  }

  remove(item: TireSize): void {
    this.deleteMutation.mutate(item.id);
  }

  restore(item: TireSize): void {
    this.restoreMutation.mutate(item.id);
  }
}
