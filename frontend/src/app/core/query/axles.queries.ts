import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { AxlesService } from '../services/settings/axles.service';
import { parseRouteId } from '../utils/id.util';

const REFERENCE_LIST_PARAMS = { page: 1, per_page: 100 } as const;

export function injectAxlesListQuery() {
  const axlesService = inject(AxlesService);

  return injectQuery(() => ({
    queryKey: [...queryKeys.axles.all, 'list'] as const,
    queryFn: toQueryFn(axlesService.list(REFERENCE_LIST_PARAMS)),
  }));
}

export function injectAxleDetailQuery(id: () => number | string | undefined) {
  const axlesService = inject(AxlesService);

  return injectQuery(() => {
    const axleId = parseRouteId(id());
    return {
      queryKey: queryKeys.axles.detail(axleId ?? 0),
      queryFn: toQueryFn(axlesService.get(axleId!)),
      enabled: axleId !== undefined,
    };
  });
}
