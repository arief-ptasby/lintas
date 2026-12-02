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
  CreateInventoryBan,
  injectInventoryBanDetailQuery,
  injectRegionalsListQuery,
  injectTerminalsListQuery,
  injectTireSizesListQuery,
  InventoryBansService,
  mutationErrorMessage,
  TIRE_CONDITION_OPTIONS,
  TIRE_INVENTORY_STATUS_OPTIONS,
  TireCondition,
  TireInventoryStatus,
  UpdateInventoryBan,
  WarehousesService,
  toQueryFn,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-inventory-ban-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './inventory-ban-form-page.component.html',
  styleUrls: ['./inventory-ban-form-page.component.less'],
})
export class InventoryBanFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly inventoryBansService = inject(InventoryBansService);
  private readonly warehousesService = inject(WarehousesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly banId = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? Number(id) : undefined;
  });
  readonly isEdit = computed(() => !!this.banId());
  readonly banQuery = injectInventoryBanDetailQuery(() => this.banId());
  readonly regionalsQuery = injectRegionalsListQuery();
  readonly tireSizesQuery = injectTireSizesListQuery(() => ({ page: 1, per_page: 100 }));

  readonly selectedRegionalId = signal<number | undefined>(undefined);
  readonly selectedTerminalId = signal<number | undefined>(undefined);
  readonly terminalsQuery = injectTerminalsListQuery(() => this.selectedRegionalId());

  readonly warehousesQuery = injectQuery(() => ({
    queryKey: ['warehouses', 'list', this.selectedRegionalId(), this.selectedTerminalId()],
    queryFn: toQueryFn(
      this.warehousesService.list({
        page: 1,
        per_page: 100,
        regional_id: this.selectedRegionalId(),
        terminal_id: this.selectedTerminalId(),
      }),
    ),
    enabled: !!this.selectedRegionalId() && !!this.selectedTerminalId(),
  }));

  readonly conditionOptions = TIRE_CONDITION_OPTIONS;
  readonly statusOptions = TIRE_INVENTORY_STATUS_OPTIONS;

  form = this.fb.nonNullable.group({
    serial_number: ['', [Validators.required]],
    emboss_number: ['', [Validators.required]],
    brand: ['', [Validators.required]],
    tire_size_id: [null as number | null, [Validators.required]],
    condition: ['Baru' as TireCondition, [Validators.required]],
    status: ['Gudang' as TireInventoryStatus, [Validators.required]],
    regional_id: [null as number | null, [Validators.required]],
    terminal_id: [null as number | null, [Validators.required]],
    warehouse_id: [null as number | null, [Validators.required]],
  });

  private readonly createPrefillApplied = signal(false);

  constructor() {
    this.form.controls.terminal_id.disable();
    this.form.controls.warehouse_id.disable();

    this.form.controls.regional_id.valueChanges.subscribe((value) => {
      this.selectedRegionalId.set(value ?? undefined);
      this.form.controls.terminal_id.setValue(null);
      this.form.controls.warehouse_id.setValue(null);
      if (!value) {
        this.form.controls.terminal_id.disable();
        this.form.controls.warehouse_id.disable();
      } else {
        this.form.controls.terminal_id.enable();
      }
    });

    this.form.controls.terminal_id.valueChanges.subscribe((value) => {
      this.selectedTerminalId.set(value ?? undefined);
      this.form.controls.warehouse_id.setValue(null);
      if (!value) {
        this.form.controls.warehouse_id.disable();
      } else {
        this.form.controls.warehouse_id.enable();
      }
    });

    effect(() => {
      const ban = this.banQuery.data();
      if (!ban || !this.isEdit()) {
        return;
      }

      this.form.patchValue({
        serial_number: ban.serial_number,
        emboss_number: ban.emboss_number,
        brand: ban.brand,
        tire_size_id: ban.tire_size_id,
        condition: ban.condition,
        status: ban.status,
        regional_id: ban.warehouse.regional.id,
        terminal_id: ban.warehouse.terminal.id,
        warehouse_id: ban.warehouse_id,
      });
      this.selectedRegionalId.set(ban.warehouse.regional.id);
      this.selectedTerminalId.set(ban.warehouse.terminal.id);
      this.cdr.markForCheck();
    });

    effect(() => {
      if (this.isEdit() || this.createPrefillApplied()) {
        return;
      }

      const warehouseId = Number(this.route.snapshot.queryParamMap.get('warehouse_id'));
      const regionalId = Number(this.route.snapshot.queryParamMap.get('regional_id'));
      const terminalId = Number(this.route.snapshot.queryParamMap.get('terminal_id'));
      if (!warehouseId || !regionalId || !terminalId) {
        return;
      }

      this.selectedRegionalId.set(regionalId);
      this.selectedTerminalId.set(terminalId);
      this.form.controls.regional_id.setValue(regionalId, { emitEvent: false });
      this.form.controls.terminal_id.enable({ emitEvent: false });
      this.form.controls.terminal_id.setValue(terminalId, { emitEvent: false });
      this.form.controls.warehouse_id.enable({ emitEvent: false });

      const warehouses = this.warehousesQuery.data()?.data;
      if (!warehouses?.some((warehouse) => warehouse.id === warehouseId)) {
        return;
      }

      this.form.controls.warehouse_id.setValue(warehouseId, { emitEvent: false });
      this.createPrefillApplied.set(true);
      this.cdr.markForCheck();
    });
  }

  get isMounted(): boolean {
    return this.banQuery.data()?.status === 'Terpasang';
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

  get warehouseOptions() {
    return (this.warehousesQuery.data()?.data ?? []).map((warehouse) => ({
      value: warehouse.id,
      label: `${warehouse.code} — ${warehouse.name}`,
    }));
  }

  get tireSizeOptions() {
    return (this.tireSizesQuery.data()?.data ?? [])
      .filter((item) => item.is_active)
      .map((item) => ({
        value: item.id,
        label: `${item.size_code} — ${item.dimension}`,
      }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();

      if (this.isEdit()) {
        const id = this.banId();
        if (!id) throw new Error('Invalid ban id');

        const payload: UpdateInventoryBan = {
          serial_number: raw.serial_number,
          emboss_number: raw.emboss_number,
          brand: raw.brand,
          tire_size_id: raw.tire_size_id ?? undefined,
          condition: raw.condition,
          status: raw.status,
          warehouse_id: raw.warehouse_id ?? undefined,
        };

        return lastValueFrom(this.inventoryBansService.update(id, payload));
      }

      const payload: CreateInventoryBan = {
        serial_number: raw.serial_number,
        emboss_number: raw.emboss_number,
        brand: raw.brand,
        tire_size_id: raw.tire_size_id!,
        condition: raw.condition,
        status: raw.status,
        warehouse_id: raw.warehouse_id!,
      };

      return lastValueFrom(this.inventoryBansService.create(payload));
    },
    onSuccess: (ban) => {
      this.msg.success(
        this.isEdit() ? 'Data ban berhasil diperbarui' : 'Data ban berhasil ditambahkan',
      );
      this.router.navigate(['/inventory-ban', ban.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan data ban'));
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
    const id = this.banId();
    if (id) {
      this.router.navigate(['/inventory-ban', id]);
      return;
    }
    this.router.navigate(['/inventory-ban']);
  }
}
