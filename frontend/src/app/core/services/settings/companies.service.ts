import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  Company,
  CompanyDetail,
  CreateCompany,
  OwnershipType,
  UpdateCompany,
} from '../../models/companies/company.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

export interface CompanyQuery {
  page?: number;
  per_page?: number;
  q?: string;
  ownership_type?: OwnershipType;
}

@Injectable({ providedIn: 'root' })
export class CompaniesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/companies';

  get(id: number) {
    return this.http.get<CompanyDetail>(`${this.base}/${id}`);
  }

  list(query: CompanyQuery = {}) {
    return this.http.get<PaginatedResult<Company>>(this.base, query);
  }

  create(data: CreateCompany) {
    return this.http.post<Company>(this.base, data);
  }

  update(id: number, data: UpdateCompany) {
    return this.http.patch<Company>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
