import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult } from '../../models/shared/pagination.model';
import {
  ExecuteWarehousePutawayPayload,
  ExecuteWarehousePutawayResult,
  WarehousePutawayQuery,
  WarehousePutawayStagingBan,
} from '../../models/warehouse-putaway/warehouse-putaway.model';

@Injectable({ providedIn: 'root' })
export class WarehousePutawayService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'warehouse-putaway';

  listStaging(query: WarehousePutawayQuery = {}) {
    return this.http.get<PaginatedResult<WarehousePutawayStagingBan>>(this.base, query);
  }

  execute(payload: ExecuteWarehousePutawayPayload) {
    return this.http.post<ExecuteWarehousePutawayResult>(this.base, payload);
  }
}