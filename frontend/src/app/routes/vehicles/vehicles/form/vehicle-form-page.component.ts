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
  CreateVehicle,
  injectAxlesListQuery,
  injectCompaniesListQuery,
  injectRegionalsListQuery,
  injectTerminalsListQuery,
  injectVehicleDetailQuery,
  mutationErrorMessage,
  MtStatus,
  OwnershipType,
  parseRouteId,
  UpdateVehicle,
  VehicleStatus,
  VehiclesService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vehicle-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './vehicle-form-page.component.html',
  styleUrls: ['./vehicle-form-page.component.less'],
})
export class VehicleFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehiclesService = inject(VehiclesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly vehicleId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.vehicleId());
  readonly vehicleQuery = injectVehicleDetailQuery(() => this.vehicleId());
  readonly regionalsQuery = injectRegionalsListQuery();
  readonly companiesQuery = injectCompaniesListQuery();
  readonly axlesQuery = injectAxlesListQuery();

  readonly selectedRegionalId = signal<number | undefined>(undefined);
  readonly terminalsQuery = injectTerminalsListQuery(() => this.selectedRegionalId());

  readonly statusOptions = [
    { value: 'ACTIVE' as VehicleStatus, label: 'Active' },
    { value: 'INACTIVE' as VehicleStatus, label: 'Inactive' },
  ];

  readonly ownershipOptions = [
    { value: 'Own' as OwnershipType, label: 'Own' },
    { value: 'Vendor' as OwnershipType, label: 'Vendor' },
  ];

  readonly mtStatusOptions = [
    { value: 'Tetap' as MtStatus, label: 'Tetap' },
    { value: 'Cadangan' as MtStatus, label: 'Cadangan' },
  ];

  form = this.fb.nonNullable.group({
    fleet_code: ['', [Validators.required]],
    plate_number: ['', [Validators.required]],
    regional_id: [null as number | null, [Validators.required]],
    terminal_id: [null as number | null, [Validators.required]],
    company_id: [null as number | null, [Validators.required]],
    ownership: ['Own' as OwnershipType, [Validators.required]],
    mt_status: ['Tetap' as MtStatus, [Validators.required]],
    odometer: [0, [Validators.required, Validators.min(0)]],
    axle_id: [null as number | null, [Validators.required]],
    capacity: ['', [Validators.required]],
    status: ['ACTIVE' as VehicleStatus, [Validators.required]],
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
      const vehicle = this.vehicleQuery.data();
      if (!vehicle || !this.isEdit()) {
        return;
      }

      this.form.patchValue({
        fleet_code: vehicle.fleet_code,
        plate_number: vehicle.plate_number,
        regional_id: vehicle.regional_id,
        terminal_id: vehicle.terminal_id,
        company_id: vehicle.company_id,
        ownership: vehicle.ownership,
        mt_status: vehicle.mt_status,
        odometer: vehicle.odometer,
        axle_id: vehicle.axle_id,
        capacity: vehicle.capacity,
        status: vehicle.status,
        is_active: vehicle.is_active,
      });
      this.selectedRegionalId.set(vehicle.regional_id);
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

  get companyOptions() {
    return (this.companiesQuery.data()?.data ?? []).map((company) => ({
      value: company.id,
      label: `${company.code} — ${company.name}`,
    }));
  }

  get axleOptions() {
    return (this.axlesQuery.data()?.data ?? []).map((axle) => ({
      value: axle.id,
      label: `${axle.code}${axle.description ? ` — ${axle.description}` : ''}`,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();

      if (this.isEdit()) {
        const id = this.vehicleId();
        if (!id) throw new Error('Invalid vehicle id');

        const payload: UpdateVehicle = {
          fleet_code: raw.fleet_code,
          plate_number: raw.plate_number,
          regional_id: raw.regional_id ?? undefined,
          terminal_id: raw.terminal_id ?? undefined,
          company_id: raw.company_id ?? undefined,
          ownership: raw.ownership,
          mt_status: raw.mt_status,
          odometer: raw.odometer,
          axle_id: raw.axle_id ?? undefined,
          capacity: raw.capacity,
          status: raw.status,
          is_active: raw.is_active,
        };

        return lastValueFrom(this.vehiclesService.update(id, payload));
      }

      const payload: CreateVehicle = {
        fleet_code: raw.fleet_code,
        plate_number: raw.plate_number,
        regional_id: raw.regional_id!,
        terminal_id: raw.terminal_id!,
        company_id: raw.company_id!,
        ownership: raw.ownership,
        mt_status: raw.mt_status,
        odometer: raw.odometer,
        axle_id: raw.axle_id!,
        capacity: raw.capacity,
        status: raw.status,
        is_active: raw.is_active,
      };

      return lastValueFrom(this.vehiclesService.create(payload));
    },
    onSuccess: (vehicle) => {
      this.msg.success(
        this.isEdit() ? 'Armada berhasil diperbarui' : 'Armada berhasil ditambahkan',
      );
      this.router.navigate(['/vehicles', vehicle.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan armada'));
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
    const id = this.vehicleId();
    if (id) {
      this.router.navigate(['/vehicles', id]);
      return;
    }
    this.router.navigate(['/vehicles']);
  }
}
