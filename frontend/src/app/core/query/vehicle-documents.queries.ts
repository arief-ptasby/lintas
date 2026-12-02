import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { VehicleDocumentsService } from '../services/vehicle-documents/vehicle-documents.service';
import { parseRouteId } from '../utils/id.util';

export function injectVehicleDocumentDetailQuery(id: () => number | string | undefined) {
  const service = inject(VehicleDocumentsService);

  return injectQuery(() => {
    const docId = parseRouteId(id());
    return {
      queryKey: queryKeys.vehicleDocuments.detail(docId ?? 0),
      queryFn: toQueryFn(service.get(docId!)),
      enabled: docId !== undefined,
    };
  });
}

export function injectAvailableVehiclesQuery() {
  const service = inject(VehicleDocumentsService);

  return injectQuery(() => ({
    queryKey: queryKeys.vehicleDocuments.availableVehicles,
    queryFn: toQueryFn(service.availableVehicles()),
  }));
}
