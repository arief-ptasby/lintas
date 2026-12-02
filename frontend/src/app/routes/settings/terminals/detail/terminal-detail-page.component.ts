import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  injectTerminalDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  SessionService,
  TerminalsService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-terminal-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './terminal-detail-page.component.html',
  styleUrls: ['./terminal-detail-page.component.less'],
})
export class TerminalDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly terminalsService = inject(TerminalsService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly terminalId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly terminalQuery = injectTerminalDetailQuery(() => this.terminalId());

  readonly canUpdate = computed(() => this.session.hasPermission(PERMISSIONS.TERMINALS.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(PERMISSIONS.TERMINALS.DELETE));

  get terminal() {
    return this.terminalQuery.data();
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.terminalsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Terminal berhasil dihapus');
      this.router.navigate(['/terminals']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus terminal'));
    },
  }));

  edit(): void {
    const id = this.terminalId();
    if (id) {
      this.router.navigate(['/terminals', id, 'edit']);
    }
  }

  remove(): void {
    const id = this.terminalId();
    if (!id) return;

    const item = this.terminal;
    if (item && (item.user_count > 0 || item.vehicle_count > 0)) {
      this.msg.error('Terminal masih digunakan oleh user atau armada');
      return;
    }

    this.deleteMutation.mutate(id);
  }

  back(): void {
    this.router.navigate(['/terminals']);
  }
}
