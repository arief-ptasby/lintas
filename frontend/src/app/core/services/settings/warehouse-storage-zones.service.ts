import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  CreateWarehouseStorageZone,
  UpdateWarehouseStorageZone,
  WarehouseStorageMovementsPage,
  WarehouseStorageZonesList,
  WarehouseStorageZone,
} from '../../models/settings/warehouse-storage-zone.model';

@Injectable({ providedIn: 'root' })
export class WarehouseStorageZonesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/warehouse-storage-zones';

  list(warehouseId: number, showInactive = false) {
    return this.http.get<WarehouseStorageZonesList>(this.base, {
      warehouse_id: warehouseId,
      show_inactive: showInactive,
    });
  }

  listMovements(warehouseId: number, zoneId: number, page = 1, perPage = 20) {
    return this.http.get<WarehouseStorageMovementsPage>(`${this.base}/movements`, {
      warehouse_id: warehouseId,
      zone_id: zoneId,
      page,
      per_page: perPage,
    });
  }

  create(data: CreateWarehouseStorageZone) {
    return this.http.post<WarehouseStorageZone>(this.base, data);
  }

  update(id: number, data: UpdateWarehouseStorageZone) {
    return this.http.patch<WarehouseStorageZone>(`${this.base}/${id}`, data);
  }

  remove(id: number) {
    return this.http.delete<WarehouseStorageZone>(`${this.base}/${id}`);
  }

  restore(id: number) {
    return this.http.patch<WarehouseStorageZone>(`${this.base}/${id}/restore`, {});
  }
}