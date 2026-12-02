import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AxleType,
  CreateRotasiPayload,
  RotasiLoadVehicleData,
  RotasiService,
  TirePosition,
  injectRotasiDetailQuery,
  injectRotasiEligibleVehiclesQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasAxleChassisVisualComponent, LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { lastValueFrom } from 'rxjs';

type ChassisStatusMap = Record<string, 'empty' | 'pending' | 'ok' | 'warn' | 'danger'>;

@Component({
  selector: 'app-rotasi-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    FormsModule,
    RouterLink,
    LintasSelectComponent,
    LintasAxleChassisVisualComponent,
    NzUploadModule,
  ],
  templateUrl: './rotasi-form-page.component.html',
  styleUrls: ['./rotasi-form-page.component.less'],
})
export class RotasiFormPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RotasiService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);

  readonly editId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly isEdit = computed(() => this.editId() !== undefined);

  readonly detailQuery = injectRotasiDetailQuery(() => this.editId());
  readonly vehiclesQuery = injectRotasiEligibleVehiclesQuery(() => ({}));

  readonly sourceVehicleId = signal<number | null>(null);
  readonly targetVehicleId = signal<number | null>(null);
  readonly sourcePosition = signal<string | null>(null);
  readonly targetPosition = signal<string | null>(null);
  readonly sourceSerial = signal('');
  readonly notes = signal('');
  readonly sourceData = signal<RotasiLoadVehicleData | null>(null);
  readonly targetData = signal<RotasiLoadVehicleData | null>(null);
  readonly loadingSource = signal(false);
  readonly loadingTarget = signal(false);
  readonly photosBefore = signal<File[]>([]);
  readonly photosAfter = signal<File[]>([]);
  private readonly hydrated = signal(false);

  readonly sourceOptions = computed(() =>
    (this.vehiclesQuery.data()?.data ?? [])
      .filter((v) => v.can_be_source)
      .map((v) => ({
        value: v.id,
        label: `${v.fleet_code} · ${v.plate_number}`,
      })),
  );

  readonly targetOptions = computed(() =>
    (this.vehiclesQuery.data()?.data ?? []).map((v) => ({
      value: v.id,
      label: `${v.fleet_code} · ${v.plate_number}`,
    })),
  );

  readonly sourceAxleTypes = computed((): AxleType[] =>
    this.toAxleTypes(this.sourceData()?.axle.axle_types),
  );
  readonly sourceTirePositions = computed((): TirePosition[] =>
    this.toTirePositions(this.sourceData()?.axle.tire_positions),
  );
  readonly targetAxleTypes = computed((): AxleType[] =>
    this.toAxleTypes(this.targetData()?.axle.axle_types),
  );
  readonly targetTirePositions = computed((): TirePosition[] =>
    this.toTirePositions(this.targetData()?.axle.tire_positions),
  );

  readonly sourceStatusMap = computed((): ChassisStatusMap => {
    const data = this.sourceData()?.posisi_data ?? {};
    const map: ChassisStatusMap = {};
    for (const [name, pos] of Object.entries(data)) {
      map[name] = pos.has_ban ? 'ok' : 'empty';
    }
    return map;
  });

  readonly targetStatusMap = computed((): ChassisStatusMap => {
    const data = this.targetData()?.posisi_data ?? {};
    const map: ChassisStatusMap = {};
    for (const [name, pos] of Object.entries(data)) {
      map[name] = pos.has_ban ? 'ok' : 'empty';
    }
    return map;
  });

  readonly targetSerialPreview = computed(() => {
    const pos = this.targetPosition();
    if (!pos) return null;
    return this.targetData()?.posisi_data?.[pos]?.ban?.serial_number ?? null;
  });

  readonly saveMutation = injectMutation(() => ({
    mutationFn: async (payload: {
      id?: number;
      body: CreateRotasiPayload;
      files?: { photosBefore?: File[]; photosAfter?: File[] };
    }) => {
      if (payload.id) {
        return lastValueFrom(this.service.update(payload.id, payload.body));
      }
      return lastValueFrom(this.service.create(payload.body, payload.files));
    },
    onSuccess: (result) => {
      this.msg.success(this.isEdit() ? 'Rotasi diperbarui' : 'Pengajuan rotasi dibuat');
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.rotasis.all });
      this.router.navigate(['/rotasi', result.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyimpan rotasi'));
    },
  }));

  constructor() {
    effect(() => {
      if (this.hydrated() || !this.isEdit()) return;
      const item = this.detailQuery.data();
      if (!item) return;
      this.hydrated.set(true);
      this.sourceVehicleId.set(item.source_vehicle_id);
      this.targetVehicleId.set(item.target_vehicle_id);
      this.sourcePosition.set(item.source_position);
      this.targetPosition.set(item.target_position);
      this.sourceSerial.set(item.source_serial_number);
      this.notes.set(item.notes ?? '');
      void this.loadSource(item.source_vehicle_id);
      void this.loadTarget(item.target_vehicle_id);
    });
  }

  async onSourceVehicleChange(id: number | null): Promise<void> {
    this.sourceVehicleId.set(id);
    this.sourcePosition.set(null);
    this.sourceSerial.set('');
    this.sourceData.set(null);
    if (id) await this.loadSource(id);
  }

  async onTargetVehicleChange(id: number | null): Promise<void> {
    this.targetVehicleId.set(id);
    this.targetPosition.set(null);
    this.targetData.set(null);
    if (id) await this.loadTarget(id);
  }

  onSourcePositionSelect(name: string): void {
    const ban = this.sourceData()?.posisi_data?.[name]?.ban;
    if (!ban) {
      this.msg.warning('Posisi asal harus memiliki ban terpasang');
      return;
    }
    this.sourcePosition.set(name);
    this.sourceSerial.set(ban.serial_number);
  }

  onTargetPositionSelect(name: string): void {
    this.targetPosition.set(name);
  }

  beforeUploadBefore = (file: NzUploadFile): boolean => {
    this.photosBefore.update((list) => [...list, file as unknown as File].slice(0, 5));
    return false;
  };

  beforeUploadAfter = (file: NzUploadFile): boolean => {
    this.photosAfter.update((list) => [...list, file as unknown as File].slice(0, 5));
    return false;
  };

  submit(): void {
    const sourceVehicleId = this.sourceVehicleId();
    const targetVehicleId = this.targetVehicleId();
    const sourcePosition = this.sourcePosition();
    const targetPosition = this.targetPosition();
    const sourceSerial = this.sourceSerial().trim();

    if (
      !sourceVehicleId ||
      !targetVehicleId ||
      !sourcePosition ||
      !targetPosition ||
      !sourceSerial
    ) {
      this.msg.warning('Lengkapi armada asal/tujuan dan posisi');
      return;
    }

    if (
      sourceVehicleId === targetVehicleId &&
      sourcePosition.toUpperCase() === targetPosition.toUpperCase()
    ) {
      this.msg.warning('Posisi target tidak boleh sama dengan posisi asal');
      return;
    }

    const body: CreateRotasiPayload = {
      source_vehicle_id: sourceVehicleId,
      source_position: sourcePosition,
      source_serial_number: sourceSerial,
      target_vehicle_id: targetVehicleId,
      target_position: targetPosition,
      notes: this.notes().trim() || null,
    };

    this.saveMutation.mutate({
      id: this.editId(),
      body,
      files: this.isEdit()
        ? undefined
        : { photosBefore: this.photosBefore(), photosAfter: this.photosAfter() },
    });
  }

  back(): void {
    this.router.navigate(['/rotasi']);
  }

  private async loadSource(id: number): Promise<void> {
    this.loadingSource.set(true);
    try {
      const data = await lastValueFrom(this.service.loadVehicleData(id));
      this.sourceData.set(data);
    } catch (err) {
      this.msg.error(mutationErrorMessage(err, 'Gagal memuat armada asal'));
    } finally {
      this.loadingSource.set(false);
    }
  }

  private async loadTarget(id: number): Promise<void> {
    this.loadingTarget.set(true);
    try {
      const data = await lastValueFrom(this.service.loadVehicleData(id));
      this.targetData.set(data);
    } catch (err) {
      this.msg.error(mutationErrorMessage(err, 'Gagal memuat armada tujuan'));
    } finally {
      this.loadingTarget.set(false);
    }
  }

  private toAxleTypes(raw: string[] | undefined): AxleType[] {
    return (raw ?? []).filter((t): t is AxleType => t === 'Single' || t === 'Dual');
  }

  private toTirePositions(raw: Array<{ name: string; type: string }> | undefined): TirePosition[] {
    return (raw ?? []).map((p) => ({
      name: p.name,
      type: (p.type === 'Cadangan' || p.type === 'Spare'
        ? p.type
        : 'Utama') as TirePosition['type'],
    }));
  }
}
