import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { DashboardService } from '../services/dashboard/dashboard.service';

export function injectDashboardSummaryQuery() {
  const dashboardService = inject(DashboardService);

  return injectQuery(() => ({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: toQueryFn(dashboardService.getSummary()),
  }));
}
