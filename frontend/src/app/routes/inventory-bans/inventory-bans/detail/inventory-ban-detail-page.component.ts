import { DatePipe, DecimalPipe } from '@angular/common';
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
  injectInventoryBanDetailQuery,
  InventoryBansService,
  mutationErrorMessage,
  parseRouteId,
  PERMISSIONS,
  SessionService,
  TIRE_STATUS_COLORS,
  tireStatusLabel,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';
import { injectMutation } from '@tanstack/angular-query-experimental';
import { NzMessageService } from 'ng-zorro-antd/message';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-inventory-ban-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, DatePipe, DecimalPipe],
  templateUrl: './inventory-ban-detail-page.component.html',
  styleUrls: ['./inventory-ban-detail-page.component.less'],
})
export class InventoryBanDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly inventoryBansService = inject(InventoryBansService);
  private readonly session = inject(SessionService);
  private readonly msg = inject(NzMessageService);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly banId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly banQuery = injectInventoryBanDetailQuery(() => this.banId());

  readonly canUpdate = computed(() =>
    this.session.hasPermission(PERMISSIONS.INVENTORY_BANS.UPDATE),
  );
  readonly canDelete = computed(() =>
    this.session.hasPermission(PERMISSIONS.INVENTORY_BANS.DELETE),
  );

  get ban() {
    return this.banQuery.data();
  }

  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(this.inventoryBansService.delete(id)),
    onSuccess: () => {
      this.msg.success('Data ban berhasil dihapus');
      this.router.navigate(['/inventory-ban']);
    },
    onError: (err) => {
      this.msg.error(mutationErrorMessage(err, 'Gagal menghapus data ban'));
    },
  }));

  statusColor(status: string): string {
    return TIRE_STATUS_COLORS[status as keyof typeof TIRE_STATUS_COLORS] ?? 'default';
  }

  edit(): void {
    const id = this.banId();
    if (id) {
      this.router.navigate(['/inventory-ban', id, 'edit']);
    }
  }

  remove(): void {
    const id = this.banId();
    if (id) {
      this.deleteMutation.mutate(id);
    }
  }

  back(): void {
    this.router.navigate(['/inventory-ban']);
  }

  protected readonly tireStatusLabel = tireStatusLabel;
}
