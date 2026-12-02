import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import {
  BeritaAcara,
  BeritaAcaraDetail,
  BeritaAcaraQuery,
} from '../../models/berita-acara/berita-acara.model';
import { PaginatedResult } from '../../models/shared/pagination.model';

@Injectable({ providedIn: 'root' })
export class BeritaAcaraService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'berita-acara';

  get(id: number) {
    return this.http.get<BeritaAcaraDetail>(`${this.base}/${id}`);
  }

  list(query: BeritaAcaraQuery = {}) {
    return this.http.get<PaginatedResult<BeritaAcara>>(this.base, query);
  }
}
