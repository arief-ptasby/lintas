import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  ApproveRotasi,
  CancelRotasi,
  CreateRotasiPayload,
  RejectRotasi,
  Rotasi,
  RotasiDetail,
  RotasiEligibleVehicle,
  RotasiLoadVehicleData,
  RotasiQuery,
} from '../../models/rotasi/rotasi.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class RotasiService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'rotasi';

  get(id: number) {
    return this.http.get<RotasiDetail>(`${this.base}/${id}`);
  }

  list(query: RotasiQuery = {}) {
    return this.http.get<PaginatedResult<Rotasi>>(this.base, query);
  }

  listEligibleVehicles(query: RotasiQuery = {}) {
    return this.http.get<{ data: RotasiEligibleVehicle[] }>(`${this.base}/vehicles-eligible`, {
      ...query,
      per_page: query.per_page ?? 500,
    });
  }

  loadVehicleData(vehicleId: number) {
    return this.http.get<RotasiLoadVehicleData>(`${this.base}/load-vehicle-data/${vehicleId}`);
  }

  create(payload: CreateRotasiPayload, files?: { photosBefore?: File[]; photosAfter?: File[] }) {
    const hasFiles =
      (files?.photosBefore && files.photosBefore.length > 0) ||
      (files?.photosAfter && files.photosAfter.length > 0);

    if (!hasFiles) {
      return this.http.post<RotasiDetail>(this.base, payload);
    }

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    files?.photosBefore?.forEach((file) => {
      formData.append('photos_before', file, file.name);
    });
    files?.photosAfter?.forEach((file) => {
      formData.append('photos_after', file, file.name);
    });

    return this.http.post<RotasiDetail>(this.base, formData);
  }

  update(id: number, payload: CreateRotasiPayload) {
    return this.http.put<RotasiDetail>(`${this.base}/${id}`, payload);
  }

  approve(id: number, data: ApproveRotasi = {}) {
    return this.http.post<RotasiDetail>(`${this.base}/${id}/approve`, data);
  }

  reject(id: number, data: RejectRotasi) {
    return this.http.post<RotasiDetail>(`${this.base}/${id}/reject`, data);
  }

  cancel(id: number, data: CancelRotasi = {}) {
    return this.http.post<RotasiDetail>(`${this.base}/${id}/cancel`, data);
  }
}
