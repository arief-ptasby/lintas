import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AxleType,
  MUTASI_CONDITION_OPTIONS,
  MUTASI_LEPAS_STATUS_OPTIONS,
  MutasiMountedTire,
  MutasiService,
  MutasiWarehouseTire,
  MutasiWorkspace,
  PERMISSIONS,
  SessionService,
  WarehousesService,
  TirePosition,
  injectMutasiWorkspaceQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import {
  ChassisPositionStatusMap,
  LintasAxleChassisVisualComponent,
  LintasSelectComponent,
  LintasSelectOption,
  SHARED_IMPORTS,
} from '@shared';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-mutasi-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    FormsModule,
    RouterLink,
    DatePipe,
    NzListModule,
    NzModalModule,
    NzUploadModule,
    LintasSelectComponent,
    LintasAxleChassisVisualComponent,
  ],
  templateUrl: './mutasi-detail-page.component.html',
  styleUrls: ['./mutasi-detail-page.component.less'],
})
export class MutasiDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(MutasiService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);
  private readonly warehousesService = inject(WarehousesService);

  readonly vehicleId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('vehicleId') ?? undefined),
  );
  readonly workspaceQuery = injectMutasiWorkspaceQuery(() => this.vehicleId());

  readonly canMount = computed(() => this.session.hasPermission(PERMISSIONS.MUTASI.MOUNT));
  readonly canUnmount = computed(() => this.session.hasPermission(PERMISSIONS.MUTASI.UNMOUNT));

  readonly selectedPosition = signal<string | null>(null);
  readonly pasangOpen = signal(false);
  readonly lepasOpen = signal(false);

  readonly pasangBanId = signal<number | null>(null);
  readonly pasangOdometer = signal(0);
  readonly pasangNotes = signal('');
  readonly pasangPhotosBefore = signal<File[]>([]);
  readonly pasangPhotosAfter = signal<File[]>([]);

  readonly lepasBan = signal<MutasiMountedTire | null>(null);
  readonly lepasOdometer = signal(0);
  readonly lepasStatus = signal<'Gudang' | 'Proses_Vulka' | 'Afkir'>('Gudang');
  readonly lepasCondition = signal<'Baru' | 'Vulkanisir' | 'Afkir'>('Baru');
  readonly lepasNotes = signal('');
  readonly lepasPhotosBefore = signal<File[]>([]);
  readonly lepasPhotosAfter = signal<File[]>([]);
  readonly lepasWarehouseId = signal<number | null>(null);

  readonly lepasTargetsGudang = computed(() => this.lepasStatus() === 'Gudang');

  readonly lepasWarehousesQuery = injectQuery(() => {
    const regionalId = this.workspace?.vehicle.regional_id;
    return {
      queryKey: ['warehouses', 'mutasi-lepas', regionalId ?? 0],
      queryFn: () =>
        lastValueFrom(
          this.warehousesService.list({
            regional_id: regionalId,
            per_page: 100,
          }),
        ),
      enabled: regionalId != null,
    };
  });

  readonly lepasWarehouseSelectOptions = computed((): LintasSelectOption[] => {
    const rows = this.lepasWarehousesQuery.data()?.data ?? [];
    return rows.map((w) => ({
      value: w.id,
      label: `${w.code} · ${w.name}`,
    }));
  });

  readonly statusOptions = MUTASI_LEPAS_STATUS_OPTIONS;
  readonly conditionOptions = MUTASI_CONDITION_OPTIONS;

  get workspace(): MutasiWorkspace | undefined {
    return this.workspaceQuery.data();
  }

  readonly axleTypes = computed((): AxleType[] => {
    const types = (this.workspace?.axle.axle_types ?? []) as unknown[];
    return types.filter((t): t is AxleType => t === 'Single' || t === 'Dual');
  });

  readonly tirePositions = computed((): TirePosition[] => {
    const positions = (this.workspace?.axle.tire_positions ?? []) as Array<{
      name?: string;
      type?: string;
    }>;
    return positions
      .filter((p) => p?.name)
      .map((p) => ({
        name: String(p.name),
        type: (p.type === 'Cadangan' || p.type === 'Spare'
          ? p.type
          : 'Utama') as TirePosition['type'],
      }));
  });

  readonly positionStatus = computed((): ChassisPositionStatusMap => {
    const mounted = this.workspace?.mounted_tires ?? {};
    const map: ChassisPositionStatusMap = {};
    for (const pos of this.tirePositions()) {
      map[pos.name] = mounted[pos.name] ? 'ok' : 'empty';
    }
    return map;
  });

  readonly warehouseOptions = computed((): LintasSelectOption[] => {
    const rows = this.workspace?.warehouse_tires ?? [];
    return rows.map((t: MutasiWarehouseTire) => ({
      value: t.id,
      label: `${t.serial_number} · ${t.brand} (${t.tire_size.dimension || t.tire_size.size_code})`,
    }));
  });

  readonly mountedEntries = computed(() => {
    const mounted = this.workspace?.mounted_tires ?? {};
    return Object.entries(mounted).map(([position, tire]) => ({ position, tire }));
  });

  readonly pasangMutation = injectMutation(() => ({
    mutationFn: () => {
      const vehicleId = this.vehicleId();
      const banId = this.pasangBanId();
      const position = this.selectedPosition();
      if (!vehicleId || !banId || !position) {
        return Promise.reject(new Error('Data pasang tidak lengkap'));
      }
      return lastValueFrom(
        this.service.pasang(
          vehicleId,
          {
            inventory_ban_id: banId,
            tire_position: position,
            mount_odometer_km: this.pasangOdometer(),
            notes: this.pasangNotes().trim() || undefined,
          },
          {
            photosBefore: this.pasangPhotosBefore(),
            photosAfter: this.pasangPhotosAfter(),
          },
        ),
      );
    },
    onSuccess: (result) => {
      this.msg.success(`Ban berhasil dipasang di posisi ${this.selectedPosition()}`);
      this.pasangOpen.set(false);
      this.resetPasangForm();
      this.queryClient.setQueryData(queryKeys.mutasi.workspace(this.vehicleId()!), result);
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.mutasi.all });
    },
    onError: (error) => this.msg.error(mutationErrorMessage(error, 'Gagal pasang ban')),
  }));

  readonly lepasMutation = injectMutation(() => ({
    mutationFn: () => {
      const vehicleId = this.vehicleId();
      const ban = this.lepasBan();
      if (!vehicleId || !ban) {
        return Promise.reject(new Error('Data lepas tidak lengkap'));
      }
      const payload = {
        inventory_ban_id: ban.id,
        unmount_odometer_km: this.lepasOdometer(),
        status_akhir: this.lepasStatus(),
        condition_akhir: this.lepasCondition(),
        notes: this.lepasNotes().trim() || undefined,
        ...(this.lepasStatus() === 'Gudang' && this.lepasWarehouseId()
          ? { warehouse_id: this.lepasWarehouseId()! }
          : {}),
      };
      return lastValueFrom(
        this.service.lepas(
          vehicleId,
          payload,
          {
            photosBefore: this.lepasPhotosBefore(),
            photosAfter: this.lepasPhotosAfter(),
          },
        ),
      );
    },
    onSuccess: (result) => {
      this.msg.success(`Ban ${this.lepasBan()?.serial_number} berhasil dilepas`);
      this.lepasOpen.set(false);
      this.resetLepasForm();
      this.queryClient.setQueryData(queryKeys.mutasi.workspace(this.vehicleId()!), result);
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.mutasi.all });
    },
    onError: (error) => this.msg.error(mutationErrorMessage(error, 'Gagal lepas ban')),
  }));

  onPositionSelect(position: string): void {
    this.selectedPosition.set(position);
    const mounted = this.workspace?.mounted_tires?.[position];
    if (mounted) {
      if (!this.canUnmount()) {
        this.msg.warning('Anda tidak punya izin lepas ban');
        return;
      }
      this.openLepas(mounted);
      return;
    }
    if (!this.canMount()) {
      this.msg.warning('Anda tidak punya izin pasang ban');
      return;
    }
    this.openPasang(position);
  }

  openPasang(position: string): void {
    this.selectedPosition.set(position);
    this.pasangBanId.set(null);
    this.pasangOdometer.set(this.workspace?.vehicle.odometer ?? 0);
    this.pasangNotes.set('');
    this.pasangPhotosBefore.set([]);
    this.pasangPhotosAfter.set([]);
    this.pasangOpen.set(true);
  }

  openLepas(tire: MutasiMountedTire): void {
    this.selectedPosition.set(tire.tire_position);
    this.lepasBan.set(tire);
    this.lepasOdometer.set(this.workspace?.vehicle.odometer ?? 0);
    this.lepasStatus.set('Gudang');
    this.lepasCondition.set((tire.condition as 'Baru' | 'Vulkanisir' | 'Afkir') || 'Baru');
    this.lepasNotes.set('');
    this.lepasPhotosBefore.set([]);
    this.lepasPhotosAfter.set([]);
    this.lepasWarehouseId.set(null);
    this.lepasOpen.set(true);
  }

  submitPasang(): void {
    if (!this.pasangBanId()) {
      this.msg.warning('Pilih ban dari gudang');
      return;
    }
    this.pasangMutation.mutate();
  }

  submitLepas(): void {
    if (this.lepasStatus() === 'Gudang' && !this.lepasWarehouseId()) {
      this.msg.warning('Pilih gudang tujuan untuk ban masuk staging');
      return;
    }
    this.lepasMutation.mutate();
  }

  openPrint(logId: number): void {
    this.router.navigate(['/mutasi/logs', logId, 'print']);
  }

  openBa(baId: number): void {
    this.router.navigate(['/berita-acara', baId]);
  }

  beforeUploadBefore = (file: NzUploadFile): boolean => {
    this.appendPhoto('before', file);
    return false;
  };

  beforeUploadAfter = (file: NzUploadFile): boolean => {
    this.appendPhoto('after', file);
    return false;
  };

  private appendPhoto(kind: 'before' | 'after', file: NzUploadFile): void {
    const raw = file as NzUploadFile & { originFileObj?: File };
    const blob = raw.originFileObj ?? (file as unknown as File);
    if (!(blob instanceof File)) return;

    if (this.pasangOpen()) {
      if (kind === 'before') {
        this.pasangPhotosBefore.update((list) => [...list, blob].slice(0, 5));
      } else {
        this.pasangPhotosAfter.update((list) => [...list, blob].slice(0, 5));
      }
      return;
    }
    if (kind === 'before') {
      this.lepasPhotosBefore.update((list) => [...list, blob].slice(0, 5));
    } else {
      this.lepasPhotosAfter.update((list) => [...list, blob].slice(0, 5));
    }
  }

  private resetPasangForm(): void {
    this.pasangBanId.set(null);
    this.pasangNotes.set('');
    this.pasangPhotosBefore.set([]);
    this.pasangPhotosAfter.set([]);
  }

  private resetLepasForm(): void {
    this.lepasBan.set(null);
    this.lepasNotes.set('');
    this.lepasPhotosBefore.set([]);
    this.lepasPhotosAfter.set([]);
    this.lepasWarehouseId.set(null);
  }
}
