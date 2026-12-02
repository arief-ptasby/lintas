import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { AlihSupplyQuery } from '../models/alih-supply/alih-supply.model';
import { AlihSupplyService } from '../services/alih-supply/alih-supply.service';
import { parseRouteId } from '../utils/id.util';

export function injectAlihSupplyDetailQuery(id: () => number | string | undefined) {
  const service = inject(AlihSupplyService);

  return injectQuery(() => {
    const alihSupplyId = parseRouteId(id());
    return {
      queryKey: queryKeys.alihSupplies.detail(alihSupplyId ?? 0),
      queryFn: toQueryFn(service.get(alihSupplyId!)),
      enabled: alihSupplyId !== undefined,
    };
  });
}

export function injectAlihSupplyEligibleVehiclesQuery(filters: () => AlihSupplyQuery = () => ({})) {
  const service = inject(AlihSupplyService);

  return injectQuery(() => ({
    queryKey: queryKeys.alihSupplies.eligibleVehicles(filters() as Record<string, unknown>),
    queryFn: toQueryFn(service.listEligibleVehicles(filters())),
  }));
}
