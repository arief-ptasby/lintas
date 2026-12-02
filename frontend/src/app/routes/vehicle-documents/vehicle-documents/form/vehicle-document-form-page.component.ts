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
  AvailableVehicle,
  CreateVehicleDocument,
  injectAvailableVehiclesQuery,
  injectVehicleDocumentDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  UpdateVehicleDocument,
  VehicleDocumentVehicle,
  VehicleDocumentsService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

function toIsoDate(value: Date | null): string | undefined {
  if (!value) return undefined;
  return value.toISOString().split('T')[0];
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

@Component({
  selector: 'app-vehicle-document-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent],
  templateUrl: './vehicle-document-form-page.component.html',
  styleUrls: ['./vehicle-document-form-page.component.less'],
})
export class VehicleDocumentFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehicleDocumentsService = inject(VehicleDocumentsService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly docId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => !!this.docId());
  readonly docQuery = injectVehicleDocumentDetailQuery(() => this.docId());
  readonly availableVehiclesQuery = injectAvailableVehiclesQuery();

  readonly selectedVehicleId = signal<number | null>(null);

  readonly preselectedVehicleId = computed(() => {
    const raw = this.route.snapshot.queryParamMap.get('vehicle_id');
    return raw ? parseRouteId(raw) : undefined;
  });

  readonly availableVehiclesEmpty = computed(
    () => !this.isEdit() && (this.availableVehiclesQuery.data()?.length ?? 0) === 0,
  );

  readonly selectedVehicle = computed((): AvailableVehicle | VehicleDocumentVehicle | null => {
    const vehicleId = this.selectedVehicleId();
    if (!vehicleId) {
      return null;
    }

    if (this.isEdit()) {
      const doc = this.docQuery.data();
      if (doc?.vehicle_id === vehicleId) {
        return doc.vehicle;
      }
    }

    return (this.availableVehiclesQuery.data() ?? []).find((v) => v.id === vehicleId) ?? null;
  });

  readonly showDocumentFields = computed(() => this.isEdit() || !!this.selectedVehicle());

  form = this.fb.nonNullable.group({
    vehicle_id: [null as number | null, [Validators.required]],
    brand: [''],
    year: [''],
    vehicle_type: [''],
    tank_manufacture_year: [''],
    chassis_number: [''],
    engine_number: [''],
    fuel_type: [''],
    hazmat_permit_number: [''],
    pressure_vessel_certificate: [''],
    psv_certificate: [''],
    stnk_expires_at: [null as Date | null],
    tank_keur_expires_at: [null as Date | null],
    head_keur_expires_at: [null as Date | null],
    tank_disnaker_expires_at: [null as Date | null],
    tank_expires_at: [null as Date | null],
    tank_coi_expires_at: [null as Date | null],
    hazmat_expires_at: [null as Date | null],
    migas_expires_at: [null as Date | null],
    psv_expires_at: [null as Date | null],
    psv_coi_expires_at: [null as Date | null],
    head_truck_expires_at: [null as Date | null],
    is_active: [true],
  });

  constructor() {
    this.form.controls.vehicle_id.valueChanges.subscribe((value) => {
      this.selectedVehicleId.set(value);
      this.cdr.markForCheck();
    });

    effect(() => {
      const doc = this.docQuery.data();
      if (doc && this.isEdit()) {
        this.form.patchValue({
          vehicle_id: doc.vehicle_id,
          brand: doc.brand ?? '',
          year: doc.year ?? '',
          vehicle_type: doc.vehicle_type ?? '',
          tank_manufacture_year: doc.tank_manufacture_year ?? '',
          chassis_number: doc.chassis_number ?? '',
          engine_number: doc.engine_number ?? '',
          fuel_type: doc.fuel_type ?? '',
          hazmat_permit_number: doc.hazmat_permit_number ?? '',
          pressure_vessel_certificate: doc.pressure_vessel_certificate ?? '',
          psv_certificate: doc.psv_certificate ?? '',
          stnk_expires_at: parseDate(doc.stnk_expires_at),
          tank_keur_expires_at: parseDate(doc.tank_keur_expires_at),
          head_keur_expires_at: parseDate(doc.head_keur_expires_at),
          tank_disnaker_expires_at: parseDate(doc.tank_disnaker_expires_at),
          tank_expires_at: parseDate(doc.tank_expires_at),
          tank_coi_expires_at: parseDate(doc.tank_coi_expires_at),
          hazmat_expires_at: parseDate(doc.hazmat_expires_at),
          migas_expires_at: parseDate(doc.migas_expires_at),
          psv_expires_at: parseDate(doc.psv_expires_at),
          psv_coi_expires_at: parseDate(doc.psv_coi_expires_at),
          head_truck_expires_at: parseDate(doc.head_truck_expires_at),
          is_active: doc.is_active,
        });
        this.selectedVehicleId.set(doc.vehicle_id);
        this.form.controls.vehicle_id.disable();
        this.cdr.markForCheck();
        return;
      }

      const preselected = this.preselectedVehicleId();
      if (preselected && !this.isEdit()) {
        this.form.patchValue({ vehicle_id: preselected });
        this.selectedVehicleId.set(preselected);
        this.cdr.markForCheck();
      }
    });
  }

  get vehicleOptions() {
    const fromApi = (this.availableVehiclesQuery.data() ?? []).map((v) => ({
      value: v.id,
      label: `${v.fleet_code} — ${v.plate_number} (${v.regional.code})`,
    }));

    const doc = this.docQuery.data();
    if (doc?.vehicle && this.isEdit()) {
      const exists = fromApi.some((o) => o.value === doc.vehicle_id);
      if (!exists) {
        fromApi.unshift({
          value: doc.vehicle_id,
          label: `${doc.vehicle.fleet_code} — ${doc.vehicle.plate_number}`,
        });
      }
    }

    return fromApi;
  }

  vehicleRegionalLabel(vehicle: AvailableVehicle | VehicleDocumentVehicle): string {
    if ('regional' in vehicle && vehicle.regional) {
      return vehicle.regional.name ?? vehicle.regional.code;
    }
    return '-';
  }

  vehicleTerminalLabel(vehicle: AvailableVehicle | VehicleDocumentVehicle): string {
    if ('terminal' in vehicle && vehicle.terminal) {
      return vehicle.terminal.name;
    }
    return '-';
  }

  vehicleStatusLabel(vehicle: AvailableVehicle | VehicleDocumentVehicle): string {
    if ('status' in vehicle && vehicle.status) {
      return vehicle.status;
    }
    return '-';
  }

  private buildPayload(): CreateVehicleDocument {
    const raw = this.form.getRawValue();
    return {
      vehicle_id: raw.vehicle_id!,
      brand: raw.brand || undefined,
      year: raw.year || undefined,
      vehicle_type: raw.vehicle_type || undefined,
      tank_manufacture_year: raw.tank_manufacture_year || undefined,
      chassis_number: raw.chassis_number || undefined,
      engine_number: raw.engine_number || undefined,
      fuel_type: raw.fuel_type || undefined,
      hazmat_permit_number: raw.hazmat_permit_number || undefined,
      pressure_vessel_certificate: raw.pressure_vessel_certificate || undefined,
      psv_certificate: raw.psv_certificate || undefined,
      stnk_expires_at: toIsoDate(raw.stnk_expires_at),
      tank_keur_expires_at: toIsoDate(raw.tank_keur_expires_at),
      head_keur_expires_at: toIsoDate(raw.head_keur_expires_at),
      tank_disnaker_expires_at: toIsoDate(raw.tank_disnaker_expires_at),
      tank_expires_at: toIsoDate(raw.tank_expires_at),
      tank_coi_expires_at: toIsoDate(raw.tank_coi_expires_at),
      hazmat_expires_at: toIsoDate(raw.hazmat_expires_at),
      migas_expires_at: toIsoDate(raw.migas_expires_at),
      psv_expires_at: toIsoDate(raw.psv_expires_at),
      psv_coi_expires_at: toIsoDate(raw.psv_coi_expires_at),
      head_truck_expires_at: toIsoDate(raw.head_truck_expires_at),
      is_active: raw.is_active,
    };
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const payload = this.buildPayload();

      if (this.isEdit()) {
        const id = this.docId();
        if (!id) throw new Error('Invalid document id');
        const { vehicle_id: _v, ...updatePayload } = payload;
        return lastValueFrom(
          this.vehicleDocumentsService.update(id, updatePayload as UpdateVehicleDocument),
        );
      }

      return lastValueFrom(this.vehicleDocumentsService.create(payload));
    },
    onSuccess: (doc) => {
      this.msg.success(
        this.isEdit() ? 'Dokumen berhasil diperbarui' : 'Dokumen berhasil ditambahkan',
      );
      this.router.navigate(['/vehicle-documents', doc.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan dokumen'));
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
    const id = this.docId();
    if (id) {
      this.router.navigate(['/vehicle-documents', id]);
      return;
    }
    this.router.navigate(['/vehicle-documents']);
  }
}
