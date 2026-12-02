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
  PERMISSIONS,
  RotasiService,
  SessionService,
  injectRotasiDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
  rotasiStatusApprovalColor,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-rotasi-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, DatePipe, FormsModule, RouterLink, NzModalModule],
  templateUrl: './rotasi-detail-page.component.html',
  styleUrls: ['./rotasi-detail-page.component.less'],
})
export class RotasiDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(RotasiService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly rotasiId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly detailQuery = injectRotasiDetailQuery(() => this.rotasiId());

  readonly canApprove = computed(() => this.session.hasPermission(PERMISSIONS.ROTASI.APPROVE));
  readonly canCancel = computed(() => this.session.hasPermission(PERMISSIONS.ROTASI.CANCEL));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.ROTASI.UPDATE));

  readonly approveModalVisible = signal(false);
  readonly rejectModalVisible = signal(false);
  readonly cancelModalVisible = signal(false);
  readonly approveNotes = signal('');
  readonly rejectNotes = signal('');
  readonly cancelReason = signal('');

  get item() {
    return this.detailQuery.data();
  }

  readonly isPending = computed(() => this.item?.status_approval === 'PENDING');
  readonly canEdit = computed(() => {
    const status = this.item?.status_approval;
    return status === 'PENDING' || status === 'REJECTED';
  });

  readonly approveMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; approval_notes?: string }) =>
      lastValueFrom(
        this.service.approve(payload.id, {
          approval_notes: payload.approval_notes || null,
        }),
      ),
    onSuccess: () => {
      this.msg.success('Rotasi disetujui dan ban dipindahkan');
      this.approveModalVisible.set(false);
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal approve rotasi'));
    },
  }));

  readonly rejectMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; approval_notes: string }) =>
      lastValueFrom(this.service.reject(payload.id, { approval_notes: payload.approval_notes })),
    onSuccess: () => {
      this.msg.success('Pengajuan rotasi ditolak');
      this.rejectModalVisible.set(false);
      this.rejectNotes.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menolak rotasi'));
    },
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; cancel_reason?: string }) =>
      lastValueFrom(
        this.service.cancel(payload.id, { cancel_reason: payload.cancel_reason || null }),
      ),
    onSuccess: () => {
      this.msg.success('Rotasi dibatalkan');
      this.cancelModalVisible.set(false);
      this.cancelReason.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal membatalkan rotasi'));
    },
  }));

  statusColor(status: string): string {
    return rotasiStatusApprovalColor(status);
  }

  openApprove(): void {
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

  openEdit(): void {
    const id = this.rotasiId();
    if (id) this.router.navigate(['/rotasi', id, 'edit']);
  }

  openBa(baId: number): void {
    this.router.navigate(['/berita-acara', baId]);
  }

  submitApprove(): void {
    const id = this.rotasiId();
    if (!id) return;
    this.approveMutation.mutate({
      id,
      approval_notes: this.approveNotes().trim() || undefined,
    });
  }

  submitReject(): void {
    const id = this.rotasiId();
    const notes = this.rejectNotes().trim();
    if (!id) return;
    if (!notes) {
      this.msg.warning('Alasan penolakan wajib diisi');
      return;
    }
    this.rejectMutation.mutate({ id, approval_notes: notes });
  }

  submitCancel(): void {
    const id = this.rotasiId();
    if (!id) return;
    this.cancelMutation.mutate({ id, cancel_reason: this.cancelReason().trim() || undefined });
  }

  back(): void {
    this.router.navigate(['/rotasi']);
  }

  private invalidateDetail(): void {
    const id = this.rotasiId();
    if (id) {
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.rotasis.detail(id) });
    }
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.rotasis.all });
  }
}
