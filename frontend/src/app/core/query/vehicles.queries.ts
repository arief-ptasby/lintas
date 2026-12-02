import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query-experimental';

import { queryKeys } from './query-keys';
import { toQueryFn } from './rxjs-query';
import { VehiclesService } from '../services/vehicles/vehicles.service';
import { parseRouteId } from '../utils/id.util';

export function injectVehicleDetailQuery(id: () => number | string | undefined) {
  const vehiclesService = inject(VehiclesService);

  return injectQuery(() => {
    const vehicleId = parseRouteId(id());
    return {
      queryKey: queryKeys.vehicles.detail(vehicleId ?? 0),
      queryFn: toQueryFn(vehiclesService.get(vehicleId!)),
      enabled: vehicleId !== undefined,
    };
  });
}

export function injectVehicleTireOverviewQuery(
  id: () => number | string | undefined,
  page: () => number = () => 1,
  perPage: () => number = () => 20,
  enabled: () => boolean = () => true,
) {
  const vehiclesService = inject(VehiclesService);

  return injectQuery(() => {
    const vehicleId = parseRouteId(id());
    const currentPage = page();
    const currentPerPage = perPage();
    return {
      queryKey: queryKeys.vehicles.tireOverview(vehicleId ?? 0, currentPage, currentPerPage),
      queryFn: toQueryFn(
        vehiclesService.getTireOverview(vehicleId!, {
          page: currentPage,
          per_page: currentPerPage,
        }),
      ),
      enabled: vehicleId !== undefined && enabled(),
    };
  });
}
