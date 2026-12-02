import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  CreateTerminal,
  Terminal,
  TerminalDetail,
  UpdateTerminal,
} from '../../models/terminals/terminal.model';

export interface TerminalQuery {
  page?: number;
  per_page?: number;
  q?: string;
  regional_id?: number;
}

@Injectable({ providedIn: 'root' })
export class TerminalsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'settings/terminals';

  get(id: number) {
    return this.http.get<TerminalDetail>(`${this.base}/${id}`);
  }

  list(query: TerminalQuery = {}) {
    return this.http.get<PaginatedResult<Terminal>>(this.base, query);
  }

  create(data: CreateTerminal) {
    return this.http.post<Terminal>(this.base, data);
  }

  update(id: number, data: UpdateTerminal) {
    return this.http.patch<Terminal>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }
}
