import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AxleType,
  ExecuteTvcFollowUpPayload,
  TirePosition,
  TireVisualCheckPositionDetail,
  TireVisualCheckService,
  TvcFollowUpAction,
  TvcFollowUpItem,
  injectTireVisualCheckDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  queryKeys,
  SessionService,
  WarehousesService,
  tvcFollowUpActionLabel,
  tvcFollowUpStatusColor,
  tvcStatusAkhirColor,
  tvcStatusApprovalColor,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { LintasAxleChassisVisualComponent, LintasSelectComponent, SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-tire-visual-check-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    PageHeaderModule,
    DatePipe,
    FormsModule,
    RouterLink,
    NzModalModule,
    NzRadioModule,
    NzDatePickerModule,
    LintasAxleChassisVisualComponent,
    LintasSelectComponent,
  ],
  templateUrl: './tire-visual-check-detail-page.component.html',
  styleUrls: ['./tire-visual-check-detail-page.component.less'],
})
export class TireVisualCheckDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(TireVisualCheckService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);
  private readonly warehousesService = inject(WarehousesService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly checkId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly checkQuery = injectTireVisualCheckDetailQuery(() => this.checkId());

  readonly canApprove = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.APPROVE),
  );
  readonly canCancel = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.CANCEL),
  );
  readonly canFollowUpExecute = computed(() =>
    this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.FOLLOW_UP_EXECUTE),
  );
  readonly canFollowUpRead = computed(
    () =>
      this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.FOLLOW_UP_READ) ||
      this.session.hasPermission(PERMISSIONS.TIRE_VISUAL_CHECK.READ),
  );

  readonly approveModalVisible = signal(false);
  readonly rejectModalVisible = signal(false);
  readonly cancelModalVisible = signal(false);
  readonly followUpModalVisible = signal(false);
  readonly approveFinalStatus = signal<'GO' | 'NO GO'>('GO');
  readonly approveNotes = signal('');
  readonly rejectNotes = signal('');
  readonly cancelReason = signal('');

  readonly selectedFollowUp = signal<TvcFollowUpItem | null>(null);
  readonly followUpAction = signal<TvcFollowUpAction | null>(null);
  readonly followUpOdometer = signal<number | null>(null);
  readonly followUpCondition = signal<string>('Baru');
  readonly followUpVendor = signal('');
  readonly followUpSentAt = signal<Date | null>(new Date());
  readonly followUpNotes = signal('');
  readonly followUpMonitorUntil = signal<Date | null>(null);
  readonly followUpWarehouseId = signal<number | null>(null);

  readonly followUpNeedsWarehouse = computed(() => {
    const a = this.followUpAction();
    return a === 'LEPAS_GUDANG' || a === 'VULKANISIR';
  });

  readonly followUpWarehousesQuery = injectQuery(() => {
    const regionalId = this.item?.regional_id;
    return {
      queryKey: ['warehouses', 'tvc-follow-up', regionalId ?? 0],
      queryFn: () =>
        lastValueFrom(this.warehousesService.list({ regional_id: regionalId!, per_page: 100 })),
      enabled: regionalId != null && this.followUpModalVisible(),
    };
  });

  readonly followUpWarehouseOptions = computed(() => {
    const rows = this.followUpWarehousesQuery.data()?.data ?? [];
    return rows.map((w) => ({ value: w.id, label: `${w.code} · ${w.name}` }));
  });

  get item() {
    return this.checkQuery.data();
  }

  readonly isPending = computed(() => this.item?.status_approval === 'Pending');
  readonly isApproved = computed(() => {
    const s = this.item?.status_approval;
    return s === 'GO' || s === 'NO GO';
  });
  readonly canShowCancel = computed(() => {
    const status = this.item?.status_approval;
    return status === 'Pending' || status === 'REJECTED';
  });

  readonly followUps = computed(() => this.item?.follow_ups ?? []);
  readonly hasFollowUps = computed(() => this.followUps().length > 0);
  readonly showFollowUpSection = computed(() => this.isApproved() && this.hasFollowUps());

  readonly axleTypes = computed((): AxleType[] => {
    const types = this.item?.axle?.axle_types ?? [];
    return types.filter((t): t is AxleType => t === 'Single' || t === 'Dual');
  });

  readonly tirePositions = computed((): TirePosition[] => {
    const positions = this.item?.axle?.tire_positions ?? [];
    return positions.map((p) => ({
      name: p.name,
      type: (p.type === 'Cadangan' || p.type === 'Spare'
        ? p.type
        : 'Utama') as TirePosition['type'],
    }));
  });

  readonly positionEntries = computed(() => {
    const detail = this.item?.detail_per_position ?? {};
    return Object.entries(detail).map(([position, value]) => ({ position, value }));
  });

  readonly hasSideInfo = computed(() => {
    const data = this.item;
    if (!data) return false;
    return !!(
      data.berita_acara ||
      data.general_notes ||
      data.approver_name ||
      data.approval_notes ||
      data.cancelled_by ||
      data.follow_up_status
    );
  });

  readonly hasChassis = computed(
    () => this.axleTypes().length > 0 && this.tirePositions().length > 0,
  );

  readonly needsUnmountFields = computed(() => {
    const a = this.followUpAction();
    return a === 'LEPAS_GUDANG' || a === 'LEPAS_AFKIR' || a === 'VULKANISIR';
  });

  readonly approveMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; final_status: 'GO' | 'NO GO'; notes?: string }) =>
      lastValueFrom(
        this.service.approve(payload.id, {
          final_status: payload.final_status,
          notes: payload.notes || null,
        }),
      ),
    onSuccess: () => {
      this.msg.success('Inspeksi berhasil di-approve');
      this.approveModalVisible.set(false);
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal approve inspeksi'));
    },
  }));

  readonly rejectMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; notes: string }) =>
      lastValueFrom(this.service.reject(payload.id, { notes: payload.notes })),
    onSuccess: () => {
      this.msg.success('Inspeksi ditolak');
      this.rejectModalVisible.set(false);
      this.rejectNotes.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menolak inspeksi'));
    },
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; reason?: string }) =>
      lastValueFrom(this.service.cancel(payload.id, { reason: payload.reason || null })),
    onSuccess: () => {
      this.msg.success('Inspeksi dibatalkan');
      this.cancelModalVisible.set(false);
      this.cancelReason.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal membatalkan inspeksi'));
    },
  }));

  readonly followUpMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; position: string; body: ExecuteTvcFollowUpPayload }) =>
      lastValueFrom(this.service.executeFollowUp(payload.id, payload.position, payload.body)),
    onSuccess: () => {
      this.msg.success('Tindak lanjut berhasil dieksekusi');
      this.followUpModalVisible.set(false);
      this.selectedFollowUp.set(null);
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal eksekusi tindak lanjut'));
    },
  }));

  statusApprovalColor(status: string): string {
    return tvcStatusApprovalColor(status);
  }

  statusAkhirColor(status: string): string {
    return tvcStatusAkhirColor(status);
  }

  followUpStatusColor(status: string | null | undefined): string {
    return tvcFollowUpStatusColor(status);
  }

  actionLabel(action: string): string {
    return tvcFollowUpActionLabel(action);
  }

  componentEntries(pos: TireVisualCheckPositionDetail) {
    return Object.entries(pos.komponen ?? {});
  }

  openApprove(): void {
    this.approveFinalStatus.set(this.item?.status_akhir === 'NO GO' ? 'NO GO' : 'GO');
    this.approveNotes.set('');
    this.approveModalVisible.set(true);
  }

  openReject(): void {
    this.rejectNotes.set('');
    this.rejectModalVisible.set(true);
  }

  openCancel(): void {
    this.cancelReason.set('');
    this.cancelModalVisible.set(true);
  }

  openFollowUp(item: TvcFollowUpItem): void {
    this.selectedFollowUp.set(item);
    this.followUpAction.set(item.recommended_action as TvcFollowUpAction);
    this.followUpOdometer.set(this.item?.odometer ?? null);
    this.followUpCondition.set('Baru');
    this.followUpVendor.set('');
    this.followUpSentAt.set(new Date());
    this.followUpNotes.set('');
    this.followUpMonitorUntil.set(null);
    this.followUpModalVisible.set(true);
  }

  openPrint(): void {
    const id = this.checkId();
    if (id) {
      this.router.navigate(['/tire-visual-check', id, 'print']);
    }
  }

  openBaPrint(baId: number): void {
    this.router.navigate(['/berita-acara', baId, 'print']);
  }

  submitApprove(): void {
    const id = this.checkId();
    if (!id) return;
    this.approveMutation.mutate({
      id,
      final_status: this.approveFinalStatus(),
      notes: this.approveNotes().trim() || undefined,
    });
  }

  submitReject(): void {
    const id = this.checkId();
    const notes = this.rejectNotes().trim();
    if (!id) return;
    if (!notes) {
      this.msg.warning('Alasan reject wajib diisi');
      return;
    }
    this.rejectMutation.mutate({ id, notes });
  }

  submitCancel(): void {
    const id = this.checkId();
    if (!id) return;
    this.cancelMutation.mutate({ id, reason: this.cancelReason().trim() || undefined });
  }

  submitFollowUp(): void {
    const id = this.checkId();
    const fu = this.selectedFollowUp();
    const action = this.followUpAction();
    if (!id || !fu || !action) return;

    const body: ExecuteTvcFollowUpPayload = { action_type: action };
    const notes = this.followUpNotes().trim();

    if (action === 'LEPAS_GUDANG' || action === 'LEPAS_AFKIR' || action === 'VULKANISIR') {
      const odo = this.followUpOdometer();
      if (odo == null || odo < 0) {
        this.msg.warning('Odometer lepas wajib diisi');
        return;
      }
      body.unmount_odometer_km = odo;
      if (action !== 'LEPAS_AFKIR') {
        body.condition_akhir = this.followUpCondition();
      }
    }

    if (action === 'VULKANISIR') {
      if (!this.followUpVendor().trim()) {
        this.msg.warning('Vendor vulkanisir wajib diisi');
        return;
      }
      if (!this.followUpSentAt()) {
        this.msg.warning('Tanggal kirim wajib diisi');
        return;
      }
      body.vendor_name = this.followUpVendor().trim();
      body.sent_at = this.followUpSentAt()!.toISOString();
      body.notes = notes || undefined;
    }

    if (action === 'PERBAIKAN_DI_TEMPAT' || action === 'MONITOR') {
      if (!notes) {
        this.msg.warning('Catatan wajib diisi');
        return;
      }
      body.notes = notes;
    }

    if (action === 'MONITOR') {
      if (!this.followUpMonitorUntil()) {
        this.msg.warning('Tanggal monitor wajib diisi');
        return;
      }
      body.monitor_until = this.followUpMonitorUntil()!.toISOString();
    }

    if (action === 'LEPAS_GUDANG' || action === 'LEPAS_AFKIR') {
      body.notes = notes || undefined;
    }

    if (action === 'LEPAS_GUDANG' || action === 'VULKANISIR') {
      const wh = this.followUpWarehouseId();
      if (!wh) {
        this.msg.warning('Pilih gudang tujuan (staging)');
        return;
      }
      body.warehouse_id = wh;
    }

    this.followUpMutation.mutate({ id, position: fu.tire_position, body });
  }

  back(): void {
    this.router.navigate(['/tire-visual-check']);
  }

  private invalidateDetail(): void {
    const id = this.checkId();
    if (id) {
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.tireVisualChecks.detail(id) });
    }
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.tireVisualChecks.all });
  }
}
