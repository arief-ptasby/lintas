import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  VehicleTireOverview,
  VehicleTireOverviewQuery,
} from '../../models/vehicles/vehicle-tire-overview.model';
import {
  CreateVehicle,
  UpdateVehicle,
  Vehicle,
  VehicleDetail,
  VehicleStatus,
} from '../../models/vehicles/vehicle.model';

export interface VehicleQuery {
  page?: number;
  per_page?: number;
  q?: string;
  regional_id?: number;
  terminal_id?: number;
  status?: VehicleStatus;
}

@Injectable({ providedIn: 'root' })
export class VehiclesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'vehicles';

  get(id: number) {
    return this.http.get<VehicleDetail>(`${this.base}/${id}`);
  }

  getTireOverview(id: number, query: VehicleTireOverviewQuery = {}) {
    return this.http.get<VehicleTireOverview>(`${this.base}/${id}/tire-overview`, query);
  }

  list(query: VehicleQuery = {}) {
    return this.http.get<PaginatedResult<Vehicle>>(this.base, query);
  }

  create(data: CreateVehicle) {
    return this.http.post<Vehicle>(this.base, data);
  }

  update(id: number, data: UpdateVehicle) {
    return this.http.patch<Vehicle>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
