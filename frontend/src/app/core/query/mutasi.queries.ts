import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { MutasiService } from '../services/mutasi/mutasi.service';
import { parseRouteId } from '../utils/id.util';

export function injectMutasiWorkspaceQuery(vehicleId: () => number | string | undefined) {
  const service = inject(MutasiService);

  return injectQuery(() => {
    const id = parseRouteId(vehicleId());
    return {
      queryKey: queryKeys.mutasi.workspace(id ?? 0),
      queryFn: toQueryFn(service.getWorkspace(id!)),
      enabled: id !== undefined,
    };
  });
}

export function injectMutasiPrintLogQuery(logId: () => number | string | undefined) {
  const service = inject(MutasiService);

  return injectQuery(() => {
    const id = parseRouteId(logId());
    return {
      queryKey: queryKeys.mutasi.printLog(id ?? 0),
      queryFn: toQueryFn(service.printLog(id!)),
      enabled: id !== undefined,
    };
  });
}
