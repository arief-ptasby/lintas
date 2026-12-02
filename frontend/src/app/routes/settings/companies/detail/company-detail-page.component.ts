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
  injectCompanyDetailQuery,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  CompaniesService,
  SessionService,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-company-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule],
  templateUrl: './company-detail-page.component.html',
  styleUrls: ['./company-detail-page.component.less'],
})
export class CompanyDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly companiesService = inject(CompaniesService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');
  readonly permissions = PERMISSIONS.COMPANIES;

  readonly companyId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly companyQuery = injectCompanyDetailQuery(() => this.companyId());

  readonly canUpdate = computed(() => this.session.hasPermission(this.permissions.UPDATE));
  readonly canDelete = computed(() => this.session.hasPermission(this.permissions.DELETE));

  get company() {
    return this.companyQuery.data();
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.companiesService.delete(id)),
    onSuccess: () => {
      this.msg.success('Perusahaan berhasil dihapus');
      this.router.navigate(['/companies']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus perusahaan'));
    },
  }));

  edit(): void {
    const id = this.companyId();
    if (id) this.router.navigate(['/companies', id, 'edit']);
  }

  remove(): void {
    const id = this.companyId();
    if (!id) return;

    const item = this.company;
    if (item && item.vehicle_count > 0) {
      this.msg.error('Perusahaan masih digunakan oleh armada');
      return;
    }
    this.deleteMutation.mutate(id);
  }

  back(): void {
    this.router.navigate(['/companies']);
  }
}
