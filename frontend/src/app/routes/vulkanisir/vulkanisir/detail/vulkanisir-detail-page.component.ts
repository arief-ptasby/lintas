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
  SessionService,
  VulkanisirService,
  injectVulkanisirDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  queryKeys,
  vulkanisirStatusColor,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { QueryClient, injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-vulkanisir-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, DatePipe, FormsModule, RouterLink, NzModalModule],
  templateUrl: './vulkanisir-detail-page.component.html',
  styleUrls: ['./vulkanisir-detail-page.component.less'],
})
export class VulkanisirDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(VulkanisirService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);
  private readonly queryClient = inject(QueryClient);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly vulkanisirId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly detailQuery = injectVulkanisirDetailQuery(() => this.vulkanisirId());

  readonly canFinish = computed(() => this.session.hasPermission(PERMISSIONS.VULKANISIR.FINISH));
  readonly canCancel = computed(() => this.session.hasPermission(PERMISSIONS.VULKANISIR.CANCEL));
  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.VULKANISIR.UPDATE));

  readonly finishModalVisible = signal(false);
  readonly cancelModalVisible = signal(false);
  readonly returnedAt = signal<Date | null>(new Date());
  readonly notesFinish = signal('');
  readonly cancelReason = signal('');

  get item() {
    return this.detailQuery.data();
  }

  readonly isProses = computed(() => this.item?.status === 'Proses');

  readonly finishMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; returned_at: string; notes_finish?: string }) =>
      lastValueFrom(
        this.service.finish(payload.id, {
          returned_at: payload.returned_at,
          notes_finish: payload.notes_finish || null,
        }),
      ),
    onSuccess: () => {
      this.msg.success('Vulkanisir selesai. Ban kembali ke Gudang.');
      this.finishModalVisible.set(false);
      this.notesFinish.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menyelesaikan vulkanisir'));
    },
  }));

  readonly cancelMutation = injectMutation(() => ({
    mutationFn: (payload: { id: number; cancel_reason?: string }) =>
      lastValueFrom(
        this.service.cancel(payload.id, { cancel_reason: payload.cancel_reason || null }),
      ),
    onSuccess: () => {
      this.msg.success('Vulkanisir dibatalkan. Ban dikembalikan ke Gudang.');
      this.cancelModalVisible.set(false);
      this.cancelReason.set('');
      this.invalidateDetail();
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal membatalkan vulkanisir'));
    },
  }));

  statusColor(status: string): string {
    return vulkanisirStatusColor(status);
  }

  openFinish(): void {
    this.returnedAt.set(new Date());
    this.notesFinish.set('');
    this.finishModalVisible.set(true);
  }

  openCancel(): void {
    this.cancelReason.set('');
    this.cancelModalVisible.set(true);
  }

  openEdit(): void {
    const id = this.vulkanisirId();
    if (id) this.router.navigate(['/vulkanisir', id, 'edit']);
  }

  submitFinish(): void {
    const id = this.vulkanisirId();
    const date = this.returnedAt();
    if (!id || !date) {
      this.msg.warning('Tanggal kembali wajib diisi');
      return;
    }
    const returnedAt = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    this.finishMutation.mutate({
      id,
      returned_at: returnedAt,
      notes_finish: this.notesFinish().trim() || undefined,
    });
  }

  submitCancel(): void {
    const id = this.vulkanisirId();
    if (!id) return;
    this.cancelMutation.mutate({ id, cancel_reason: this.cancelReason().trim() || undefined });
  }

  back(): void {
    this.router.navigate(['/vulkanisir']);
  }

  private invalidateDetail(): void {
    const id = this.vulkanisirId();
    if (id) {
      void this.queryClient.invalidateQueries({ queryKey: queryKeys.vulkanisirs.detail(id) });
    }
    void this.queryClient.invalidateQueries({ queryKey: queryKeys.vulkanisirs.all });
  }
}
