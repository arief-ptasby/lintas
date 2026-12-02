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
  AlihSupplyService,
  PERMISSIONS,
  SessionService,
  alihSupplyStatusColor,
  injectAlihSupplyDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-alih-supply-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, DatePipe, FormsModule, RouterLink, NzModalModule],
  templateUrl: './alih-supply-detail-page.component.html',
  styleUrls: ['./alih-supply-detail-page.component.less'],
})
export class AlihSupplyDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(AlihSupplyService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly alihSupplyId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly detailQuery = injectAlihSupplyDetailQuery(() => this.alihSupplyId());

  readonly canApprove = computed(() => this.session.hasPermission(PERMISSIONS.ALIH_SUPPLY.APPROVE));
  readonly canCancel = computed(() => this.session.hasPermission(PERMISSIONS.ALIH_SUPPLY.CANCEL));
  readonly canFinish = computed(() => this.session.hasPermission(PERMISSIONS.ALIH_SUPPLY.FINISH));

  readonly approveModalVisible = signal(false);
  readonly rejectModalVisible = signal(false);
  readonly cancelModalVisible = signal(false);
  readonly finishModalVisible = signal(false);
  readonly approveNotes = signal('');
  readonly rejectNotes = signal('');
  readonly cancelReason = signal('');
  readonly finishNotes = signal('');

  get item() {
    return this.detailQuery.data();
  }

  readonly isPending = computed(() => this.item?.status === 'PENDING');
  readonly isApproved = computed(() => this.item?.status === 'APPROVED');

  readonly approveMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; approval_notes?: string }) =>
      lastValueFrom(
        this.service.approve(payload.id, {
          approval_notes: payload.approval_notes || null,
        }),
      ),
    onSuccess: () => {
      this.msg.success('Alih Supply disetujui. Lokasi armada diperbarui.');
      this.approveModalVisible.set(false);
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal approve Alih Supply'));
    },
  }));

  readonly rejectMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; approval_notes: string }) =>
      lastValueFrom(this.service.reject(payload.id, { approval_notes: payload.approval_notes })),
    onSuccess: () => {
      this.msg.success('Pengajuan Alih Supply ditolak');
      this.rejectModalVisible.set(false);
      this.rejectNotes.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menolak Alih Supply'));
    },
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; cancel_reason?: string }) =>
      lastValueFrom(
        this.service.cancel(payload.id, { cancel_reason: payload.cancel_reason || null }),
      ),
    onSuccess: () => {
      this.msg.success('Pengajuan Alih Supply dibatalkan');
      this.cancelModalVisible.set(false);
      this.cancelReason.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal membatalkan Alih Supply'));
    },
  }));

  readonly finishMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; finish_notes?: string }) =>
      lastValueFrom(
        this.service.finish(payload.id, { finish_notes: payload.finish_notes || null }),
      ),
    onSuccess: () => {
      this.msg.success('Alih Supply selesai. Armada dikembalikan ke lokasi asal.');
      this.finishModalVisible.set(false);
      this.finishNotes.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyelesaikan Alih Supply'));
    },
  }));

  statusColor(status: string): string {
    return alihSupplyStatusColor(status);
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

  openFinish(): void {
    this.finishNotes.set('');
    this.finishModalVisible.set(true);
  }

  submitApprove(): void {
    const id = this.alihSupplyId();
    if (!id) return;
    this.approveMutation.mutate({
      id,
      approval_notes: this.approveNotes().trim() || undefined,
    });
  }

  submitReject(): void {
    const id = this.alihSupplyId();
    const notes = this.rejectNotes().trim();
    if (!id) return;
    if (!notes) {
      this.msg.warning('Alasan penolakan wajib diisi');
      return;
    }
    this.rejectMutation.mutate({ id, approval_notes: notes });
  }

  submitCancel(): void {
    const id = this.alihSupplyId();
    if (!id) return;
    this.cancelMutation.mutate({ id, cancel_reason: this.cancelReason().trim() || undefined });
  }

  submitFinish(): void {
    const id = this.alihSupplyId();
    if (!id) return;
    this.finishMutation.mutate({ id, finish_notes: this.finishNotes().trim() || undefined });
  }

  back(): void {
    this.router.navigate(['/alih-supply']);
  }

  private invalidateDetail(): void {
    const id = this.alihSupplyId();
    if (id) {
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.alihSupplies.detail(id) });
    }
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.alihSupplies.all });
  }
}
