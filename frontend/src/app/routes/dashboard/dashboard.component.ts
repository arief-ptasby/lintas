import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartEChartsComponent, ChartEChartsModule } from '@delon/chart/chart-echarts';
import { SHARED_IMPORTS } from '@shared';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzTagModule } from 'ng-zorro-antd/tag';

import { DashboardHeroComponent } from './components/dashboard-hero/dashboard-hero.component';
import { DashboardStatCardComponent } from './components/dashboard-stat-card/dashboard-stat-card.component';
import {
  ALERT_SEVERITY_COLOR,
  CRITICAL_SEVERITY_COLOR,
  INSPECTION_STATUS_COLOR,
  PIPELINE_COLORS,
  buildBanStatusDonutOption,
  buildInspectionTrendOption,
  buildRegionalPerformanceOption,
  buildStatCards,
} from './dashboard.charts';
import { injectDashboardSummaryQuery } from '../../core/query/dashboard.queries';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SHARED_IMPORTS,
    RouterLink,
    DatePipe,
    ChartEChartsModule,
    NzBadgeModule,
    NzButtonModule,
    NzEmptyModule,
    NzIconModule,
    NzProgressModule,
    NzSkeletonModule,
    NzTagModule,
    DashboardHeroComponent,
    DashboardStatCardComponent,
  ],
})
export class DashboardComponent {
  readonly chartsReady = signal(false);
  readonly summaryQuery = injectDashboardSummaryQuery();

  @ViewChildren(ChartEChartsComponent)
  private chartRefs?: QueryList<ChartEChartsComponent>;

  readonly summary = computed(() => this.summaryQuery.data() ?? null);
  readonly isLoading = computed(() => this.summaryQuery.isPending());
  readonly isError = computed(() => this.summaryQuery.isError());

  readonly statCards = computed(() => {
    const data = this.summary();
    return data ? buildStatCards(data.stats) : [];
  });

  readonly pendingActions = computed(() => this.summary()?.pending_actions ?? []);
  readonly pendingTotal = computed(() =>
    this.pendingActions().reduce((sum, item) => sum + item.count, 0),
  );
  readonly fleetAlerts = computed(() => this.summary()?.alerts ?? []);
  readonly recentInspections = computed(() => this.summary()?.recent_inspections ?? []);
  readonly criticalFleets = computed(() => this.summary()?.critical_fleets ?? []);
  readonly pipelineMetrics = computed(() =>
    (this.summary()?.pipeline ?? []).map((item) => ({
      ...item,
      color: PIPELINE_COLORS[item.key] ?? 'var(--primary)',
    })),
  );

  readonly inspectionTrendOption = computed(() => {
    const data = this.summary();
    return data ? buildInspectionTrendOption(data.inspection_trend) : null;
  });

  readonly banStatusDonutOption = computed(() => {
    const data = this.summary();
    return data ? buildBanStatusDonutOption(data.ban_status) : null;
  });

  readonly regionalPerformanceOption = computed(() => {
    const data = this.summary();
    return data ? buildRegionalPerformanceOption(data.regional_performance) : null;
  });

  readonly inspectionStatusColor = INSPECTION_STATUS_COLOR;
  readonly alertSeverityColor = ALERT_SEVERITY_COLOR;
  readonly criticalSeverityColor = CRITICAL_SEVERITY_COLOR;

  readonly chartHeightLg = 320;
  readonly chartHeightMd = 260;
  readonly Math = Math;

  readonly pendingLinks: Record<string, string> = {
    tvc_pending: '/tire-visual-check',
    tvc_follow_up_open: '/tire-visual-check?follow_up_status=OPEN',
    rotasi_pending: '/rotasi',
    vulkanisir_proses: '/vulkanisir',
    documents_expired: '/vehicle-documents',
  };

  constructor() {
    afterNextRender(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.chartsReady.set(true);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => this.resizeCharts());
          });
        });
      });
    });
  }

  retry(): void {
    void this.summaryQuery.refetch();
  }

  alertSeverityLabel(severity: string): string {
    if (severity === 'error') return 'Kritis';
    if (severity === 'warning') return 'Peringatan';
    return 'Info';
  }

  private resizeCharts(): void {
    this.chartRefs?.forEach((ref) => ref.chart?.resize());
  }
}
