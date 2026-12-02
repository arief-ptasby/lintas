import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  AvailableVehicle,
  CreateVehicleDocument,
  UpdateVehicleDocument,
  VehicleDocument,
  VehicleDocumentDetail,
} from '../../models/vehicle-documents/vehicle-document.model';

export interface VehicleDocumentQuery {
  page?: number;
  per_page?: number;
  q?: string;
}

@Injectable({ providedIn: 'root' })
export class VehicleDocumentsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'vehicle-documents';

  get(id: number) {
    return this.http.get<VehicleDocumentDetail>(`${this.base}/${id}`);
  }

  list(query: VehicleDocumentQuery = {}) {
    return this.http.get<PaginatedResult<VehicleDocument>>(this.base, query);
  }

  availableVehicles() {
    return this.http.get<AvailableVehicle[]>(`${this.base}/available-vehicles`);
  }

  create(data: CreateVehicleDocument) {
    return this.http.post<VehicleDocument>(this.base, data);
  }

  update(id: number, data: UpdateVehicleDocument) {
    return this.http.patch<VehicleDocument>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
