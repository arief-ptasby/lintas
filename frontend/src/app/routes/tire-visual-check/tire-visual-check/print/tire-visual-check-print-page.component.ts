import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  TireVisualCheckPositionDetail,
  injectTireVisualCheckDetailQuery,
  parseRouteId,
} from '@core';
import { SHARED_IMPORTS } from '@shared';

@Component({
  selector: 'app-tire-visual-check-print-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, DatePipe, RouterLink],
  templateUrl: './tire-visual-check-print-page.component.html',
  styleUrls: ['./tire-visual-check-print-page.component.less'],
})
export class TireVisualCheckPrintPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly checkId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('id') ?? undefined),
  );
  readonly checkQuery = injectTireVisualCheckDetailQuery(() => this.checkId());

  get item() {
    return this.checkQuery.data();
  }

  readonly positionEntries = computed(() => {
    const detail = this.item?.detail_per_position ?? {};
    return Object.entries(detail).map(([position, value]) => ({ position, value }));
  });

  print(): void {
    window.print();
  }

  componentEntries(pos: TireVisualCheckPositionDetail) {
    return Object.entries(pos.komponen ?? {});
  }
}
