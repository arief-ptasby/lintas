import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  LepasBanPayload,
  MutasiActionResult,
  MutasiPrintLog,
  MutasiQuery,
  MutasiVehicleListItem,
  MutasiWorkspace,
  PasangBanPayload,
} from '../../models/mutasi/mutasi.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class MutasiService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'mutasi';

  list(query: MutasiQuery = {}) {
    return this.http.get<PaginatedResult<MutasiVehicleListItem>>(this.base, query);
  }

  getWorkspace(vehicleId: number) {
    return this.http.get<MutasiWorkspace>(`${this.base}/${vehicleId}`);
  }

  pasang(
    vehicleId: number,
    payload: PasangBanPayload,
    files?: { photosBefore?: File[]; photosAfter?: File[] },
  ) {
    return this.postAction(`${this.base}/${vehicleId}/pasang`, payload, files);
  }

  lepas(
    vehicleId: number,
    payload: LepasBanPayload,
    files?: { photosBefore?: File[]; photosAfter?: File[] },
  ) {
    return this.postAction(`${this.base}/${vehicleId}/lepas`, payload, files);
  }

  printLog(logId: number) {
    return this.http.get<MutasiPrintLog>(`${this.base}/logs/${logId}/print`);
  }

  private postAction(
    url: string,
    payload: PasangBanPayload | LepasBanPayload,
    files?: { photosBefore?: File[]; photosAfter?: File[] },
  ) {
    const hasFiles =
      (files?.photosBefore && files.photosBefore.length > 0) ||
      (files?.photosAfter && files.photosAfter.length > 0);

    if (!hasFiles) {
      return this.http.post<MutasiActionResult>(url, payload);
    }

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    files?.photosBefore?.forEach((file) => {
      formData.append('photos_before', file, file.name);
    });
    files?.photosAfter?.forEach((file) => {
      formData.append('photos_after', file, file.name);
    });
    return this.http.post<MutasiActionResult>(url, formData);
  }
}
