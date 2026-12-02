import { ChartEChartsOption } from '@delon/chart/chart-echarts';

import { CHART_COLORS, CHART_PALETTE, PIE_CHART_COLORS } from './dashboard.tokens';
import {
  DashboardBanStatusItem,
  DashboardInspectionTrendItem,
  DashboardRegionalPerformanceItem,
  FleetStatCard,
} from '../../core/models/dashboard/dashboard.model';

export function buildStatCards(stats: {
  total_armada: number;
  ban_terpasang: number;
  stock_gudang: number;
  ban_afkir: number;
}): FleetStatCard[] {
  return [
    {
      label: 'Total Armada',
      value: formatNumber(stats.total_armada),
      icon: 'car',
      colorKey: 'armada',
    },
    {
      label: 'Ban Terpasang',
      value: formatNumber(stats.ban_terpasang),
      icon: 'sync',
      colorKey: 'ban',
    },
    {
      label: 'Stock Gudang',
      value: formatNumber(stats.stock_gudang),
      icon: 'inbox',
      colorKey: 'gudang',
    },
    {
      label: 'Ban Afkir',
      value: formatNumber(stats.ban_afkir),
      icon: 'close-circle',
      colorKey: 'afkir',
    },
  ];
}

export function buildInspectionTrendOption(
  rows: DashboardInspectionTrendItem[],
): ChartEChartsOption {
  const labels = rows.map((row) => formatTrendLabel(row.date));
  const data = rows.map((row) => row.tvc_count);

  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Tire Visual Check'], bottom: 0, textStyle: { fontSize: 11 } },
    grid: { left: '3%', right: '4%', bottom: '14%', top: '10%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: labels,
      axisLabel: { fontSize: 10, interval: 4 },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { type: 'dashed', opacity: 0.3 } },
    },
    series: [
      {
        name: 'Tire Visual Check',
        type: 'line',
        smooth: true,
        symbol: 'none',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `${CHART_COLORS.primary}40` },
              { offset: 1, color: `${CHART_COLORS.primary}05` },
            ],
          },
        },
        lineStyle: { width: 2, color: CHART_COLORS.primary },
        itemStyle: { color: CHART_COLORS.primary },
        data,
      },
    ],
  };
}

export function buildBanStatusDonutOption(rows: DashboardBanStatusItem[]): ChartEChartsOption {
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: 0, top: 'center', textStyle: { fontSize: 11 } },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fafbfc', borderWidth: 2 },
        label: {
          show: true,
          position: 'center',
          formatter: () => `${formatNumber(total)}\nTotal Ban`,
          fontSize: 13,
          fontWeight: 'bold',
          lineHeight: 20,
          color: CHART_COLORS.secondary,
        },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        labelLine: { show: false },
        data: rows.map((row, index) => ({
          value: row.count,
          name: row.status,
          itemStyle: { color: PIE_CHART_COLORS[index % PIE_CHART_COLORS.length] },
        })),
      },
    ],
  };
}

export function buildRegionalPerformanceOption(
  rows: DashboardRegionalPerformanceItem[],
): ChartEChartsOption {
  const ordered = [...rows].reverse();

  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
    xAxis: { type: 'value', minInterval: 1, splitLine: { show: false } },
    yAxis: {
      type: 'category',
      data: ordered.map((row) => row.name),
      axisLabel: { fontSize: 11 },
    },
    series: [
      {
        type: 'bar',
        data: ordered.map((row, index) => ({
          value: row.active_fleet,
          itemStyle: {
            color: CHART_PALETTE[index % CHART_PALETTE.length],
            borderRadius: [0, 4, 4, 0],
          },
        })),
        barWidth: 14,
        label: { show: true, position: 'right', fontSize: 11 },
      },
    ],
  };
}

export const INSPECTION_STATUS_COLOR: Record<string, string> = {
  Pending: 'warning',
  GO: 'success',
  'NO GO': 'error',
  REJECTED: 'error',
  CANCELLED: 'default',
};

export const ALERT_SEVERITY_COLOR: Record<string, string> = {
  error: 'error',
  warning: 'warning',
  default: 'default',
};

export const CRITICAL_SEVERITY_COLOR: Record<string, string> = {
  error: 'error',
  warning: 'warning',
  default: 'default',
};

export const PIPELINE_COLORS: Record<string, string> = {
  vulkanisir_proses: CHART_COLORS.primary,
  afkir_this_month: CHART_COLORS.danger,
  rotasi_this_month: CHART_COLORS.success,
  document_compliance: CHART_COLORS.info,
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(value);
}

function formatTrendLabel(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  return `${Number(day)}/${Number(month)}`;
}
