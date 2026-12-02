import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewChild,
  computed,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  Axle,
  AxleType,
  AxlesService,
  CreateAxle,
  PERMISSIONS,
  SessionService,
  VEHICLE_TYPE_OPTIONS,
  formatAxleDescriptionRow,
  mutationErrorMessage,
  resizeAxleTypes,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { STColumn } from '@delon/abc/st';
import {
  DataTableActionEmit,
  DataTableActionInput,
  LintasAxleTypeRowsComponent,
  LintasDataTableCardComponent,
  LintasSelectComponent,
  SHARED_IMPORTS,
} from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-axles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    LintasDataTableCardComponent,
    LintasSelectComponent,
    LintasAxleTypeRowsComponent,
  ],
  templateUrl: './axles.component.html',
  styleUrls: ['./axles.component.less'],
})
export class AxlesComponent {
  @ViewChild('table') private readonly table!: LintasDataTableCardComponent;

  private readonly axlesService = inject(AxlesService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly canCreate = computed(() => this.session.hasPermission(PERMISSIONS.AXLES.CREATE));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.AXLES.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.AXLES.DELETE));
  readonly vehicleTypeOptions = [...VEHICLE_TYPE_OPTIONS];

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    description: [''],
    vehicle_type: [''],
    capacity_kl: [null as number | null],
    axle_count: [2, [Validators.required, Validators.min(1), Validators.max(10)]],
    spare_count: [1, [Validators.min(0), Validators.max(5)]],
    axle_types: [['Single', 'Dual'] as AxleType[], [Validators.required]],
  });

  constructor() {
    this.form.controls.axle_count.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((count) => {
        const next = resizeAxleTypes(count ?? 1, this.form.controls.axle_types.value);
        this.form.controls.axle_types.setValue(next, { emitEvent: false });
      });
  }

  get tableActions(): DataTableActionInput[] {
    return [{ type: 'refresh' }];
  }

  readonly tableUrl = 'settings/axles';

  columns: STColumn[] = [
    {
      title: 'Kode',
      index: 'code',
      width: '120px',
      className: 'text-primary',
    },
    {
      title: 'Deskripsi',
      index: 'description',
      format: (item: Axle) => {
        const description = item.description?.trim() || '—';
        const meta = formatAxleDescriptionRow(item);
        return meta ? `${description}\n${meta}` : description;
      },
    },
    {
      title: 'Sumbu/Ban',
      index: 'axle_count',
      width: '120px',
      className: 'text-center',
      format: (item: Axle) => `${item.axle_count} Sumbu\n${item.tire_count} Ban`,
    },
    {
      title: 'Aksi',
      fixed: 'right',
      width: '140px',
      buttons: [
        {
          icon: 'eye',
          tooltip: 'Detail / Posisi',
          click: (item: Axle) => this.view(item),
        },
        {
          icon: 'edit',
          tooltip: 'Edit',
          iif: () => this.canUpdate(),
          click: (item: Axle) => this.edit(item),
        },
        {
          icon: 'delete',
          tooltip: 'Hapus',
          className: 'text-error',
          pop: 'Hapus konfigurasi ini? Armada yang pakai axle ini akan kehilangan referensi.',
          iif: () => this.canDelete(),
          click: (item: Axle) => this.remove(item),
        },
      ],
    },
  ];

  readonly createMutation = injectMutation(() => ({
    mutationFn: () => {
      const raw = this.form.getRawValue();
      const payload: CreateAxle = {
        code: raw.code.trim().toUpperCase(),
        description: raw.description.trim() || undefined,
        vehicle_type: raw.vehicle_type || undefined,
        capacity_kl: raw.capacity_kl != null ? String(raw.capacity_kl) : undefined,
        axle_count: raw.axle_count,
        spare_count: raw.spare_count,
        axle_types: raw.axle_types,
      };
      return lastValueFrom(this.axlesService.create(payload));
    },
    onSuccess: () => {
      this.msg.success('Konfigurasi Sumbu berhasil disimpan');
      this.form.reset({
        axle_count: 2,
        spare_count: 1,
        axle_types: ['Single', 'Dual'],
        capacity_kl: null,
      });
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan konfigurasi sumbu'));
    },
  }));

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.axlesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Konfigurasi axle berhasil dihapus');
      this.table.reload();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus konfigurasi axle'));
    },
  }));

  onTableAction(_type: DataTableActionEmit): void {}

  submit(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((control) => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }
    this.createMutation.mutate();
  }

  view(axle: Axle): void {
    this.router.navigate(['/axles', axle.id]);
  }

  edit(axle: Axle): void {
    this.router.navigate(['/axles', axle.id, 'edit']);
  }

  remove(axle: Axle): void {
    this.deleteMutation.mutate(axle.id);
  }
}
