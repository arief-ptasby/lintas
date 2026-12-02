import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { injectMutasiPrintLogQuery, parseRouteId } from '@core';
import { SHARED_IMPORTS } from '@shared';

@Component({
  selector: 'app-mutasi-print-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARED_IMPORTS, DatePipe, RouterLink],
  templateUrl: './mutasi-print-page.component.html',
  styleUrls: ['./mutasi-print-page.component.less'],
})
export class MutasiPrintPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly logId = computed(() =>
    parseRouteId(this.route.snapshot.paramMap.get('logId') ?? undefined),
  );
  readonly logQuery = injectMutasiPrintLogQuery(() => this.logId());

  get item() {
    return this.logQuery.data();
  }

  print(): void {
    window.print();
  }
}
