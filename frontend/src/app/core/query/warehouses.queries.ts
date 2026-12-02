import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { WarehousesService } from '../services/settings/warehouses.service';
import { parseRouteId } from '../utils/id.util';

export function injectWarehouseDetailQuery(id: () => number | string | undefined) {
  const warehousesService = inject(WarehousesService);

  return injectQuery(() => {
    const warehouseId = parseRouteId(id());
    return {
      queryKey: queryKeys.warehouses.detail(warehouseId ?? 0),
      queryFn: toQueryFn(warehousesService.get(warehouseId!)),
      enabled: warehouseId !== undefined,
    };
  });
}
