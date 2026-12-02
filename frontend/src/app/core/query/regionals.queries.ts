import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { RegionalsService } from '../services/settings/regionals.service';
import { parseRouteId } from '../utils/id.util';

const REFERENCE_LIST_PARAMS = { page: 1, per_page: 100 } as const;

export function injectRegionalsListQuery() {
  const regionalsService = inject(RegionalsService);

  return injectQuery(() => ({
    queryKey: [...queryKeys.regionals.all, 'list'] as const,
    queryFn: toQueryFn(regionalsService.list(REFERENCE_LIST_PARAMS)),
  }));
}

export function injectRegionalDetailQuery(id: () => number | string | undefined) {
  const regionalsService = inject(RegionalsService);

  return injectQuery(() => {
    const regionalId = parseRouteId(id());
    return {
      queryKey: queryKeys.regionals.detail(regionalId ?? 0),
      queryFn: toQueryFn(regionalsService.get(regionalId!)),
      enabled: regionalId !== undefined,
    };
  });
}
