import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  ApproveTireVisualCheck,
  CancelTireVisualCheck,
  CreateTireVisualCheckPayload,
  ExecuteTvcFollowUpPayload,
  ExecuteTvcFollowUpResult,
  RejectTireVisualCheck,
  TireVisualCheck,
  TireVisualCheckDetail,
  TireVisualCheckEligibleVehicle,
  TireVisualCheckLoadVehicleData,
  TireVisualCheckQuery,
  TvcFollowUpItem,
} from '../../models/tire-visual-check/tire-visual-check.model';

@Injectable({ providedIn: 'root' })
export class TireVisualCheckService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'tire-visual-check';

  get(id: number) {
    return this.http.get<TireVisualCheckDetail>(`${this.base}/${id}`);
  }

  list(query: TireVisualCheckQuery = {}) {
    return this.http.get<PaginatedResult<TireVisualCheck>>(this.base, query);
  }

  listEligibleVehicles(query: TireVisualCheckQuery = {}) {
    return this.http.get<{ data: TireVisualCheckEligibleVehicle[] }>(
      `${this.base}/vehicles-eligible`,
      { ...query, per_page: query.per_page ?? 500 },
    );
  }

  loadVehicleData(vehicleId: number) {
    return this.http.get<TireVisualCheckLoadVehicleData>(
      `${this.base}/load-vehicle-data/${vehicleId}`,
    );
  }

  listFollowUps(id: number) {
    return this.http.get<TvcFollowUpItem[]>(`${this.base}/${id}/follow-ups`);
  }

  executeFollowUp(
    id: number,
    position: string,
    payload: ExecuteTvcFollowUpPayload,
    files?: { photosBefore?: File[]; photosAfter?: File[] },
  ) {
    const hasFiles =
      (files?.photosBefore && files.photosBefore.length > 0) ||
      (files?.photosAfter && files.photosAfter.length > 0);

    if (!hasFiles) {
      return this.http.post<ExecuteTvcFollowUpResult>(
        `${this.base}/${id}/follow-ups/${encodeURIComponent(position)}/execute`,
        payload,
      );
    }

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    files?.photosBefore?.forEach((file) => {
      formData.append('photos_before', file, file.name);
    });
    files?.photosAfter?.forEach((file) => {
      formData.append('photos_after', file, file.name);
    });

    return this.http.post<ExecuteTvcFollowUpResult>(
      `${this.base}/${id}/follow-ups/${encodeURIComponent(position)}/execute`,
      formData,
    );
  }

  create(
    payload: CreateTireVisualCheckPayload,
    files?: {
      fotoBan?: Map<string, File>;
      photosUmum?: File[];
    },
  ) {
    const hasFiles =
      (files?.fotoBan && files.fotoBan.size > 0) ||
      (files?.photosUmum && files.photosUmum.length > 0);

    if (!hasFiles) {
      return this.http.post<TireVisualCheckDetail>(this.base, payload);
    }

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));

    files?.fotoBan?.forEach((file, position) => {
      formData.append(`foto_ban[${position}]`, file, file.name);
    });

    files?.photosUmum?.forEach((file) => {
      formData.append('photos_umum', file, file.name);
    });

    return this.http.post<TireVisualCheckDetail>(this.base, formData);
  }

  approve(id: number, data: ApproveTireVisualCheck) {
    return this.http.post<TireVisualCheckDetail>(`${this.base}/${id}/approve`, data);
  }

  reject(id: number, data: RejectTireVisualCheck) {
    return this.http.post<TireVisualCheckDetail>(`${this.base}/${id}/reject`, data);
  }

  cancel(id: number, data: CancelTireVisualCheck = {}) {
    return this.http.post<TireVisualCheckDetail>(`${this.base}/${id}/cancel`, data);
  }
}
