import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  BeritaAcaraTvcSnapshot,
  injectBeritaAcaraDetailQuery,
  parseRouteId,
  tvcStatusAkhirColor,
} from '@core';
import { PageHeaderModule } from '@delon/abc/page-header';
import { SHARED_IMPORTS } from '@shared';

@Component({
  selector: 'app-berita-acara-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, PageHeaderModule, DatePipe, RouterLink],
  templateUrl: './berita-acara-detail-page.component.html',
  styleUrls: ['./berita-acara-detail-page.component.less'],
})
export class BeritaAcaraDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly headerActions = viewChild<TemplateRef<void>>('headerActionsTpl');

  readonly baId = computed(() => parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined));
  readonly baQuery = injectBeritaAcaraDetailQuery(() => this.baId());

  get item() {
    return this.baQuery.data();
  }

  readonly snapshot = computed((): BeritaAcaraTvcSnapshot => {
    const data = this.item?.data_snapshot;
    if (!data || typeof data !== 'object') return {};
    return data as BeritaAcaraTvcSnapshot;
  });

  readonly isTvc = computed(() => this.item?.type === 'TVC');

  readonly tvcId = computed(() => {
    if (!this.isTvc()) return null;
    const raw = this.item?.reference_id;
    if (!raw) return null;
    const id = Number(raw);
    return Number.isFinite(id) ? id : null;
  });

  readonly positionEntries = computed(() => {
    const detail = this.snapshot().detail_per_position ?? {};
    return Object.entries(detail).map(([position, value]) => ({ position, value }));
  });

  statusColor(status: string | null | undefined): string {
    if (!status) return 'default';
    return tvcStatusAkhirColor(status);
  }

  openTvc(): void {
    const id = this.tvcId();
    if (id) {
      this.router.navigate(['/tire-visual-check', id]);
    }
  }

  openPrint(): void {
    const id = this.baId();
    if (id) {
      this.router.navigate(['/berita-acara', id, 'print']);
    }
  }

  back(): void {
    this.router.navigate(['/berita-acara']);
  }
}
