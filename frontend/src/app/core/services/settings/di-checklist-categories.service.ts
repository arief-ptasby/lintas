import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';
import {
  CreateDiChecklistCategory,
  DiChecklistCategory,
  DiChecklistCategoryQuery,
  UpdateDiChecklistCategory,
} from '../../models/di-checklist-categories/di-checklist-category.model';

@Injectable({ providedIn: 'root' })
export class DiChecklistCategoriesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/di-checklist-categories';

  list(query: DiChecklistCategoryQuery = {}) {
    return this.http.get<DiChecklistCategory[]>(this.base, query);
  }

  get(id: number) {
    return this.http.get<DiChecklistCategory>(`${this.base}/${id}`);
  }

  create(data: CreateDiChecklistCategory) {
    return this.http.post<DiChecklistCategory>(this.base, data);
  }

  update(id: number, data: UpdateDiChecklistCategory) {
    return this.http.patch<DiChecklistCategory>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<DiChecklistCategory>(`${this.base}/${id}`);
  }

  restore(id: number) {
    return this.http.patch<DiChecklistCategory>(`${this.base}/${id}/restore`, {});
  }
}