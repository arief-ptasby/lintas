import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CreateWarehouse,
  injectRegionalsListQuery,
  injectTerminalsListQuery,
  injectWarehouseDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  UpdateWarehouse,
  WAREHOUSE_STORAGE_TYPE_OPTIONS,
  WarehousesService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-warehouse-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './warehouse-form-page.component.html',
  styleUrls: ['./warehouse-form-page.component.less'],
})
export class WarehouseFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly warehousesService = inject(WarehousesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly warehouseId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.warehouseId());
  readonly warehouseQuery = injectWarehouseDetailQuery(() => this.warehouseId());
  readonly regionalsQuery = injectRegionalsListQuery();

  readonly selectedRegionalId = signal<number | undefined>(undefined);
  readonly terminalsQuery = injectTerminalsListQuery(() => this.selectedRegionalId());

  readonly storageTypeOptions = WAREHOUSE_STORAGE_TYPE_OPTIONS;

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    name: ['', [Validators.required]],
    address: [''],
    capacity_tire: [null as number | null],
    storage_type: [null as string | null],
    regional_id: [null as number | null, [Validators.required]],
    terminal_id: [null as number | null, [Validators.required]],
    is_active: [true],
  });

  constructor() {
    this.form.controls.regional_id.valueChanges.subscribe((value) => {
      this.selectedRegionalId.set(value ?? undefined);
      if (!value) {
        this.form.controls.terminal_id.setValue(null);
        this.form.controls.terminal_id.disable();
      } else {
        this.form.controls.terminal_id.enable();
      }
    });

    effect(() => {
      const warehouse = this.warehouseQuery.data();
      if (!warehouse || !this.isEdit()) return;

      this.form.patchValue({
        code: warehouse.code,
        name: warehouse.name,
        address: warehouse.address ?? '',
        capacity_tire: warehouse.capacity_tire,
        storage_type: warehouse.storage_type,
        regional_id: warehouse.regional_id,
        terminal_id: warehouse.terminal_id,
        is_active: warehouse.is_active,
      });
      this.selectedRegionalId.set(warehouse.regional_id);
      this.cdr.markForCheck();
    });
  }

  get regionalOptions() {
    return (this.regionalsQuery.data()?.data ?? []).map((regional) => ({
      value: regional.id,
      label: `${regional.code} — ${regional.name}`,
    }));
  }

  get terminalOptions() {
    return (this.terminalsQuery.data()?.data ?? []).map((terminal) => ({
      value: terminal.id,
      label: terminal.name,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();

      if (this.isEdit()) {
        const id = this.warehouseId();
        if (!id) throw new Error('Invalid warehouse id');

        const payload: UpdateWarehouse = {
          code: raw.code,
          name: raw.name,
          address: raw.address?.trim() || undefined,
          capacity_tire: raw.capacity_tire ?? undefined,
          storage_type: (raw.storage_type as CreateWarehouse['storage_type']) ?? undefined,
          regional_id: raw.regional_id ?? undefined,
          terminal_id: raw.terminal_id ?? undefined,
          is_active: raw.is_active,
        };
        return lastValueFrom(this.warehousesService.update(id, payload));
      }

      const payload: CreateWarehouse = {
        code: raw.code,
        name: raw.name,
        address: raw.address?.trim() || undefined,
        capacity_tire: raw.capacity_tire ?? undefined,
        storage_type: (raw.storage_type as CreateWarehouse['storage_type']) ?? undefined,
        regional_id: raw.regional_id!,
        terminal_id: raw.terminal_id!,
        is_active: raw.is_active,
      };
      return lastValueFrom(this.warehousesService.create(payload));
    },
    onSuccess: (warehouse) => {
      this.msg.success(
        this.isEdit() ? 'Gudang berhasil diperbarui' : 'Gudang berhasil ditambahkan',
      );
      this.router.navigate(['/warehouses', warehouse.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan gudang'));
    },
  }));

  submit(): void {
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((control) => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      return;
    }
    this.saveMutation.mutate();
  }

  cancel(): void {
    const id = this.warehouseId();
    if (id) {
      this.router.navigate(['/warehouses', id]);
      return;
    }
    this.router.navigate(['/warehouses']);
  }
}
