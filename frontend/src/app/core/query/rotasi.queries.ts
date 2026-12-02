import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { RotasiQuery } from '../models/rotasi/rotasi.model';
import { RotasiService } from '../services/rotasi/rotasi.service';
import { parseRouteId } from '../utils/id.util';

export function injectRotasiDetailQuery(id: () => number | string | undefined) {
  const service = inject(RotasiService);

  return injectQuery(() => {
    const rotasiId = parseRouteId(id());
    return {
      queryKey: queryKeys.rotasis.detail(rotasiId ?? 0),
      queryFn: toQueryFn(service.get(rotasiId!)),
      enabled: rotasiId !== undefined,
    };
  });
}

export function injectRotasiEligibleVehiclesQuery(filters: () => RotasiQuery = () => ({})) {
  const service = inject(RotasiService);

  return injectQuery(() => ({
    queryKey: queryKeys.rotasis.eligibleVehicles(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.listEligibleVehicles(filters())),
  }));
}
