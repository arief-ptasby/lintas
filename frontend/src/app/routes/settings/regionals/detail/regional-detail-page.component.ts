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
  injectRegionalDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  RegionalsService,
  SessionService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-regional-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './regional-detail-page.component.html',
  styleUrls: ['./regional-detail-page.component.less'],
})
export class RegionalDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly regionalsService = inject(RegionalsService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly permissions = PERMISSIONS.REGIONALS;

  readonly regionalId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly regionalQuery = injectRegionalDetailQuery(() => this.regionalId());

  readonly canUpdate = computed(() => this.session.hasPermission(this.permissions.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(this.permissions.DELETE));

  get regional() {
    return this.regionalQuery.data();
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.regionalsService.delete(id)),
    onSuccess: () => {
      this.msg.success('Regional berhasil dihapus');
      this.router.navigate(['/regionals']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus regional'));
    },
  }));

  edit(): void {
    const id = this.regionalId();
    if (id) {
      this.router.navigate(['/regionals', id, 'edit']);
    }
  }

  remove(): void {
    const id = this.regionalId();
    if (!id) return;

    const item = this.regional;
    if (item && item.user_count > 0) {
      this.msg.error('Regional masih digunakan oleh user');
      return;
    }

    this.deleteMutation.mutate(id);
  }

  back(): void {
    this.router.navigate(['/regionals']);
  }
}
