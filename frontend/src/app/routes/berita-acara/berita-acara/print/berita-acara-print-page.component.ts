import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  BeritaAcaraTvcSnapshot,
  TireVisualCheckPositionDetail,
  injectBeritaAcaraDetailQuery,
  parseRouteId,
} from '@core';
import { SHARED_IMPORTS } from '@shared';

@Component({
  selector: 'app-berita-acara-print-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, DatePipe, RouterLink],
  templateUrl: './berita-acara-print-page.component.html',
  styleUrls: ['./berita-acara-print-page.component.less'],
})
export class BeritaAcaraPrintPageComponent {
  private readonly route = inject(ActivatedRoute);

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

  readonly positionEntries = computed(() => {
    const detail = this.snapshot().detail_per_position ?? {};
    return Object.entries(detail).map(([position, value]) => ({ position, value }));
  });

  print(): void {
    window.print();
  }

  componentEntries(pos: TireVisualCheckPositionDetail) {
    return Object.entries(pos.komponen ?? {});
  }
}
