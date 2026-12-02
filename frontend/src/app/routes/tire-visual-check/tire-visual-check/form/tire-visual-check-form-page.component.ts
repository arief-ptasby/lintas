import { KeyValuePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AxleType,
  CreateTireVisualCheckPayload,
  TirePosition,
  TireVisualCheckChecklistItem,
  TireVisualCheckComponentResult,
  TireVisualCheckLoadVehicleData,
  TireVisualCheckPositionDraft,
  TireVisualCheckPosisiBan,
  TireVisualCheckService,
  injectTireVisualCheckEligibleVehiclesQuery,
  mutationErrorMessage,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import {
  ChassisPositionStatusMap,
  ChassisTireStatus,
  LintasAxleChassisVisualComponent,
  LintasSelectComponent,
  LintasSelectOption,
  SHARED_IMPORTS,
} from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { lastValueFrom } from 'rxjs';

const TVC_DEFAULT_COMPONENTS = [
  'Sidewall',
  'Shoulder',
  'Tread',
  'Valve Core',
  'Valve Cap',
  'Velg/Rims',
  'Lug Nut',
  'Tire Pressure',
] as const;

interface ModalFormState {
  void_odo: boolean;
  km_akt_ban_baru: number | null;
  psi_aktual: number | null;
  rtd_aktual: number | null;
  komponen: Record<string, TireVisualCheckComponentResult>;
  foto_ban: File | null;
  foto_ban_name: string;
}

@Component({
  selector: 'app-tire-visual-check-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    FormsModule,
    RouterLink,
    KeyValuePipe,
    NzModalModule,
    NzUploadModule,
    LintasSelectComponent,
    LintasAxleChassisVisualComponent,
  ],
  templateUrl: './tire-visual-check-form-page.component.html',
  styleUrls: ['./tire-visual-check-form-page.component.less'],
})
export class TireVisualCheckFormPageComponent {
  private readonly router = inject(Router);
  private readonly service = inject(TireVisualCheckService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);

  readonly eligibleQuery = injectTireVisualCheckEligibleVehiclesQuery(() => ({ per_page: 500 }));

  readonly selectedVehicleId = signal<number | null>(null);
  readonly loadData = signal<TireVisualCheckLoadVehicleData | null>(null);
  readonly scanning = signal(false);
  readonly detail = signal<Record<string, TireVisualCheckPositionDraft>>({});
  readonly odometer = signal(0);
  readonly generalNotes = signal('');
  readonly photosUmum = signal<File[]>([]);

  readonly modalOpen = signal(false);
  readonly modalEmpty = signal(false);
  readonly modalPosisi = signal<string | null>(null);
  readonly modalBan = signal<TireVisualCheckPosisiBan | null>(null);
  readonly modalChecklist = signal<TireVisualCheckChecklistItem[]>([]);
  readonly modalForm = signal<ModalFormState | null>(null);
  readonly selectedPosition = signal<string | null>(null);

  readonly vehicleOptions = computed((): LintasSelectOption[] => {
    const rows = this.eligibleQuery.data()?.data ?? [];
    return rows.map((v) => ({
      value: v.id,
      label: `${v.fleet_code} · ${v.plate_number} (${v.mounted_tire_count} ban)`,
    }));
  });

  readonly axleTypes = computed((): AxleType[] => {
    const types = this.loadData()?.axle.axle_types ?? [];
    return types.filter((t): t is AxleType => t === 'Single' || t === 'Dual');
  });

  readonly tirePositions = computed((): TirePosition[] => {
    const positions = this.loadData()?.axle.tire_positions ?? [];
    return positions.map((p) => ({
      name: p.name,
      type: (p.type === 'Cadangan' || p.type === 'Spare'
        ? p.type
        : 'Utama') as TirePosition['type'],
    }));
  });

  readonly positionStatus = computed((): ChassisPositionStatusMap => {
    const data = this.loadData();
    const drafts = this.detail();
    if (!data) return {};

    const map: ChassisPositionStatusMap = {};
    for (const [name, pos] of Object.entries(data.posisi_data)) {
      map[name] = this.computeStatus(pos.has_ban, drafts[name]);
    }
    return map;
  });

  readonly checkedCount = computed(() => Object.keys(this.detail()).length);

  readonly previewStatusAkhir = computed((): 'GO' | 'NO GO' => {
    for (const draft of Object.values(this.detail())) {
      for (const komp of Object.values(draft.komponen)) {
        if (komp.status === 'Kurang' && komp.is_kritis) return 'NO GO';
      }
    }
    return 'GO';
  });

  readonly submitMutation = injectMutation(() => ({
    mutationFn: () => {
      const data = this.loadData();
      const vehicleId = this.selectedVehicleId();
      if (!data || !vehicleId) {
        return Promise.reject(new Error('Scan layout terlebih dahulu'));
      }

      const drafts = this.detail();
      const detail_per_position: CreateTireVisualCheckPayload['detail_per_position'] = {};
      const fotoBan = new Map<string, File>();

      for (const [position, draft] of Object.entries(drafts)) {
        const { foto_ban, ...rest } = draft;
        detail_per_position[position] = rest;
        if (foto_ban) fotoBan.set(position, foto_ban);
      }

      const payload: CreateTireVisualCheckPayload = {
        vehicle_id: vehicleId,
        odometer: this.odometer(),
        general_notes: this.generalNotes().trim() || null,
        detail_per_position,
      };

      return lastValueFrom(
        this.service.create(payload, {
          fotoBan,
          photosUmum: this.photosUmum(),
        }),
      );
    },
    onSuccess: (created) => {
      this.msg.success(`TVC ${created.log_id} berhasil disubmit`);
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.tireVisualChecks.all });
      this.router.navigate(['/tire-visual-check', created.id]);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal submit Tire Visual Check'));
    },
  }));

  async scanLayout(): Promise<void> {
    const vehicleId = this.selectedVehicleId();
    if (!vehicleId) {
      this.msg.warning('Pilih armada terlebih dahulu');
      return;
    }

    this.scanning.set(true);
    try {
      const data = await lastValueFrom(this.service.loadVehicleData(vehicleId));
      this.loadData.set(data);
      this.detail.set({});
      this.odometer.set(data.vehicle.odometer);
      this.generalNotes.set('');
      this.photosUmum.set([]);
      this.selectedPosition.set(null);
      this.msg.success('Layout armada berhasil dimuat');
    } catch (err) {
      this.msg.error(mutationErrorMessage(err, 'Gagal memuat data armada'));
      this.loadData.set(null);
    } finally {
      this.scanning.set(false);
    }
  }

  onPositionSelect(position: string): void {
    this.selectedPosition.set(position);
    this.openModal(position);
  }

  openModal(position: string): void {
    const data = this.loadData();
    if (!data) return;

    const pos = data.posisi_data[position];
    this.modalPosisi.set(position);

    if (!pos?.has_ban || !pos.ban) {
      this.modalEmpty.set(true);
      this.modalBan.set(null);
      this.modalChecklist.set([]);
      this.modalForm.set(null);
      this.modalOpen.set(true);
      return;
    }

    this.modalEmpty.set(false);
    this.modalBan.set(pos.ban);
    let checklist = data.checklist[position] ?? [];
    if (checklist.length === 0) {
      checklist = TVC_DEFAULT_COMPONENTS.map((component) => ({
        item_code: `MDB-${position}-${component}`,
        component,
        description: null,
        is_critical: component !== 'Valve Cap',
        axle_position: 0,
      }));
    }
    this.modalChecklist.set(checklist);

    const existing = this.detail()[position];
    if (existing) {
      this.modalForm.set({
        void_odo: existing.void_odo,
        km_akt_ban_baru: existing.km_akt_ban_baru ?? null,
        psi_aktual: existing.psi_aktual ?? null,
        rtd_aktual: existing.rtd_aktual ?? null,
        komponen: structuredClone(existing.komponen),
        foto_ban: existing.foto_ban ?? null,
        foto_ban_name: existing.foto_ban?.name ?? '',
      });
    } else {
      const komponen: Record<string, TireVisualCheckComponentResult> = {};
      for (const item of checklist) {
        komponen[item.component] = {
          status: '',
          catatan: '',
          is_kritis: item.is_critical,
          jumlah_baut: null,
          nilai_mm: null,
        };
      }
      this.modalForm.set({
        void_odo: false,
        km_akt_ban_baru: null,
        psi_aktual: pos.ban.actual_psi,
        rtd_aktual: pos.ban.actual_rtd_mm,
        komponen,
        foto_ban: null,
        foto_ban_name: '',
      });
    }

    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
    this.modalPosisi.set(null);
    this.modalEmpty.set(false);
    this.modalBan.set(null);
    this.modalForm.set(null);
  }

  setKomponenStatus(name: string, status: 'Baik' | 'Kurang'): void {
    const form = this.modalForm();
    if (!form) return;
    const komponen = { ...form.komponen };
    const current = komponen[name] ?? { status: '', catatan: '', is_kritis: false };
    komponen[name] = { ...current, status };
    this.modalForm.set({ ...form, komponen });
  }

  updateKomponenField(
    name: string,
    field: 'catatan' | 'jumlah_baut' | 'nilai_mm',
    value: string | number | null,
  ): void {
    const form = this.modalForm();
    if (!form) return;
    const komponen = { ...form.komponen };
    const current = komponen[name];
    if (!current) return;
    komponen[name] = { ...current, [field]: value };
    this.modalForm.set({ ...form, komponen });
  }

  patchModalForm(patch: Partial<ModalFormState>): void {
    const form = this.modalForm();
    if (!form) return;
    this.modalForm.set({ ...form, ...patch });
  }

  onModalPhotoChange(file: NzUploadFile): boolean {
    const raw = file as NzUploadFile & { originFileObj?: File };
    const blob = raw.originFileObj ?? (file as unknown as File);
    if (blob instanceof File) {
      this.patchModalForm({ foto_ban: blob, foto_ban_name: blob.name });
    }
    return false;
  }

  onPhotosUmumChange(file: NzUploadFile): boolean {
    const raw = file as NzUploadFile & { originFileObj?: File };
    const blob = raw.originFileObj ?? (file as unknown as File);
    if (blob instanceof File) {
      const next = [...this.photosUmum(), blob].slice(0, 2);
      this.photosUmum.set(next);
    }
    return false;
  }

  removePhotoUmum(index: number): void {
    this.photosUmum.set(this.photosUmum().filter((_, i) => i !== index));
  }

  saveModal(): void {
    const position = this.modalPosisi();
    const ban = this.modalBan();
    const form = this.modalForm();
    if (!position || !ban || !form) return;

    const missing = Object.entries(form.komponen)
      .filter(([, v]) => v.status !== 'Baik' && v.status !== 'Kurang')
      .map(([name]) => name);
    if (missing.length) {
      this.msg.warning(`Semua komponen harus diisi. Belum: ${missing.join(', ')}`);
      return;
    }
    if (form.void_odo && (form.km_akt_ban_baru === null || form.km_akt_ban_baru === undefined)) {
      this.msg.warning('VOID ODO dicentang — isi KM Ban Baru');
      return;
    }

    const draft: TireVisualCheckPositionDraft = {
      serial_number: ban.serial_number,
      brand: ban.brand,
      size: ban.size,
      km_akt_ban: ban.odometer_km,
      void_odo: form.void_odo,
      km_akt_ban_baru: form.void_odo ? form.km_akt_ban_baru : null,
      psi_aktual: form.psi_aktual,
      rtd_aktual: form.rtd_aktual,
      komponen: structuredClone(form.komponen),
      foto_ban: form.foto_ban,
    };

    this.detail.update((prev) => ({ ...prev, [position]: draft }));
    this.closeModal();
    this.msg.success(`Posisi ${position} tersimpan`);
  }

  clearPosition(position: string): void {
    this.detail.update((prev) => {
      const next = { ...prev };
      delete next[position];
      return next;
    });
  }

  submit(): void {
    if (this.checkedCount() < 1) {
      this.msg.warning('Minimal 1 ban harus dicek');
      return;
    }
    this.submitMutation.mutate();
  }

  komponenEntries(form: ModalFormState) {
    return Object.entries(form.komponen);
  }

  banBannerTitle(ban: TireVisualCheckPosisiBan): string {
    return `${ban.brand} | Seri: ${ban.serial_number} | ${ban.size}`;
  }

  banBannerDescription(ban: TireVisualCheckPosisiBan): string {
    const base = `KM akt ban: ${ban.odometer_km}`;
    if (!ban.last_inspection_at) return base;
    const d = new Date(ban.last_inspection_at);
    const label = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return `${base} · Inspeksi terakhir: ${label}`;
  }

  private computeStatus(hasBan: boolean, draft?: TireVisualCheckPositionDraft): ChassisTireStatus {
    if (!hasBan) return 'empty';
    if (!draft) return 'pending';

    let kritis = 0;
    let nonKritis = 0;
    for (const k of Object.values(draft.komponen)) {
      if (k.status === 'Kurang') {
        if (k.is_kritis) kritis += 1;
        else nonKritis += 1;
      }
    }
    if (kritis > 0) return 'danger';
    if (nonKritis > 0) return 'warn';
    return 'ok';
  }
}
