import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AxleType,
  AxlesService,
  UpdateAxle,
  VEHICLE_TYPE_OPTIONS,
  countPrimaryPositions,
  countSparePositions,
  injectAxleDetailQuery,
  isSparePositionType,
  mutationErrorMessage,
  parseRouteId,
  resizeAxleTypes,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasAxleTypeRowsComponent, LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { injectMutation, QueryClient } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-axle-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, LintasSelectComponent, LintasAxleTypeRowsComponent],
  templateUrl: './axle-form-page.component.html',
  styleUrls: ['./axle-form-page.component.less'],
})
export class AxleFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly axlesService = inject(AxlesService);
  private readonly msg = inject(NzMessageService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly queryClient = inject(QueryClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly axleId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly axleQuery = injectAxleDetailQuery(() => this.axleId());
  readonly vehicleTypeOptions = [...VEHICLE_TYPE_OPTIONS];

  form = this.fb.nonNullable.group({
    code: ['', [Validators.required]],
    description: [''],
    vehicle_type: [''],
    capacity_kl: [null as number | null],
    axle_count: [2, [Validators.required, Validators.min(1), Validators.max(10)]],
    spare_count: [1, [Validators.min(0), Validators.max(5)]],
    axle_types: [[] as AxleType[], [Validators.required]],
    regenerate_positions: [false],
  });

  constructor() {
    effect(() => {
      const axle = this.axleQuery.data();
      if (!axle) return;

      this.form.patchValue({
        code: axle.code,
        description: axle.description ?? '',
        vehicle_type: axle.vehicle_type ?? '',
        capacity_kl: axle.capacity_kl ? Number(axle.capacity_kl) : null,
        axle_count: axle.axle_count,
        spare_count: axle.spare_count,
        axle_types: axle.axle_types as AxleType[],
        regenerate_positions: false,
      });
      this.cdr.markForCheck();
    });

    this.form.controls.axle_count.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((count) => {
        const next = resizeAxleTypes(count ?? 1, this.form.controls.axle_types.value);
        this.form.controls.axle_types.setValue(next, { emitEvent: false });
      });
  }

  get axle() {
    return this.axleQuery.data();
  }

  get axleFormat(): string {
    return this.axle?.axle_format ?? '—';
  }

  countPrimary(): number {
    return countPrimaryPositions(this.axle?.tire_positions ?? []);
  }

  countSpare(): number {
    return countSparePositions(this.axle?.tire_positions ?? []);
  }

  isSpareType(type: string): boolean {
    return isSparePositionType(type as never);
  }

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async () => {
      const id = this.axleId();
      if (!id) throw new Error('Invalid axle id');

      const raw = this.form.getRawValue();
      const payload: UpdateAxle = {
        code: raw.code.trim().toUpperCase(),
        description: raw.description.trim() || undefined,
        vehicle_type: raw.vehicle_type || undefined,
        capacity_kl: raw.capacity_kl != null ? String(raw.capacity_kl) : undefined,
        axle_count: raw.axle_count,
        spare_count: raw.spare_count,
        axle_types: raw.axle_types,
        regenerate_positions: raw.regenerate_positions,
      };
      return lastValueFrom(this.axlesService.update(id, payload));
    },
    onSuccess: () => {
      this.msg.success('Konfigurasi axle berhasil diperbarui');
      this.queryClient.invalidateQueries({ queryKey: ['axles'] });
      this.router.navigate(['/axles']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan konfigurasi axle'));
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

  openDetail(): void {
    const id = this.axleId();
    if (id) {
      this.router.navigate(['/axles', id]);
    }
  }

  cancel(): void {
    this.router.navigate(['/axles']);
  }
}
