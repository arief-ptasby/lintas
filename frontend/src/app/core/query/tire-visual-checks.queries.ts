import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { TireVisualCheckQuery } from '../models/tire-visual-check/tire-visual-check.model';
import { TireVisualCheckService } from '../services/tire-visual-check/tire-visual-check.service';
import { parseRouteId } from '../utils/id.util';

export function injectTireVisualCheckDetailQuery(id: () => number | string | undefined) {
  const service = inject(TireVisualCheckService);

  return injectQuery(() => {
    const checkId = parseRouteId(id());
    return {
      queryKey: queryKeys.tireVisualChecks.detail(checkId ?? 0),
      queryFn: toQueryFn(service.get(checkId!)),
      enabled: checkId !== undefined,
    };
  });
}

export function injectTireVisualCheckEligibleVehiclesQuery(
  filters: () => TireVisualCheckQuery = () => ({}),
) {
  const service = inject(TireVisualCheckService);

  return injectQuery(() => ({
    queryKey: queryKeys.tireVisualChecks.eligibleVehicles(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.listEligibleVehicles(filters())),
  }));
}
