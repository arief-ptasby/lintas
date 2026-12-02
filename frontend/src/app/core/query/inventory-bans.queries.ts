import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { InventoryBansService } from '../services/inventory-bans/inventory-bans.service';
import { parseRouteId } from '../utils/id.util';

export function injectInventoryBanDetailQuery(id: () => number | string | undefined) {
  const inventoryBansService = inject(InventoryBansService);

  return injectQuery(() => {
    const banId = parseRouteId(id());
    return {
      queryKey: queryKeys.inventoryBans.detail(banId ?? 0),
      queryFn: toQueryFn(inventoryBansService.get(banId!)),
      enabled: banId !== undefined,
    };
  });
}
