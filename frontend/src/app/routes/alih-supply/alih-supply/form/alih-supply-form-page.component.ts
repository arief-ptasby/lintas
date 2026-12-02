import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AlihSupplyEligibleVehicle,
  AlihSupplyService,
  CreateAlihSupplyPayload,
  injectAlihSupplyEligibleVehiclesQuery,
  injectRegionalsListQuery,
  injectTerminalsListQuery,
  mutationErrorMessage,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-alih-supply-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent, RouterLink],
  templateUrl: './alih-supply-form-page.component.html',
  styleUrls: ['./alih-supply-form-page.component.less'],
})
export class AlihSupplyFormPageComponent {
  private readonly router = inject(Router);
  private readonly service = inject(AlihSupplyService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly queryClient = inject(QueryClient);

  readonly vehiclesQuery = injectAlihSupplyEligibleVehiclesQuery(() => ({}));
  readonly regionalsQuery = injectRegionalsListQuery();

  readonly selectedRegionalId = signal<number | undefined>(undefined);
  readonly terminalsQuery = injectTerminalsListQuery(() => this.selectedRegionalId());

  form = this.fb.nonNullable.group({
    vehicle_id: [null as number | null, [Validators.required]],
    to_regional_id: [null as number | null, [Validators.required]],
    to_terminal_id: [null as number | null, [Validators.required]],
    start_date: [null as Date | null, [Validators.required]],
    end_date: [null as Date | null],
    notes: [''],
  });

  readonly selectedVehicleId = signal<number | undefined>(undefined);
  readonly selectedVehicle = computed(() => {
    const id = this.selectedVehicleId();
    if (!id) return null;
    return (this.vehiclesQuery.data()?.data ?? []).find((v) => v.id === id) ?? null;
  });

  constructor() {
    this.form.controls.to_regional_id.valueChanges.subscribe((value) => {
      this.selectedRegionalId.set(value ?? undefined);
      this.form.controls.to_terminal_id.setValue(null);
      this.cdr.markForCheck();
    });

    this.form.controls.vehicle_id.valueChanges.subscribe((value) => {
      this.selectedVehicleId.set(value ?? undefined);
      this.cdr.markForCheck();
    });
  }

  get vehicleOptions() {
    return (this.vehiclesQuery.data()?.data ?? []).map((v: AlihSupplyEligibleVehicle) => ({
      value: v.id,
      label: `${v.fleet_code} · ${v.plate_number} (${v.regional_code}/${v.terminal_code})`,
    }));
  }

  get regionalOptions() {
    return (this.regionalsQuery.data()?.data ?? []).map((r) => ({
      value: r.id,
      label: `${r.code} — ${r.name}`,
    }));
  }

  get terminalOptions() {
    return (this.terminalsQuery.data()?.data ?? []).map((t) => ({
      value: t.id,
      label: `${t.code} — ${t.name}`,
    }));
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const raw = this.form.getRawValue();
      const toDate = (d: Date | null) =>
        d
          ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          : '';

      const payload: CreateAlihSupplyPayload = {
        vehicle_id: raw.vehicle_id!,
        to_regional_id: raw.to_regional_id!,
        to_terminal_id: raw.to_terminal_id!,
        start_date: toDate(raw.start_date),
        end_date: raw.end_date ? toDate(raw.end_date) : null,
        notes: raw.notes.trim() || null,
      };
      return lastValueFrom(this.service.create(payload));
    },
    onSuccess: (row) => {
      this.msg.success('Pengajuan Alih Supply berhasil dibuat');
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.alihSupplies.all });
      this.router.navigate(['/alih-supply', row.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal membuat pengajuan'));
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
    this.router.navigate(['/alih-supply']);
  }
}
