import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PaginatedResult, PaginationQuery } from '../../models/shared/pagination.model';
import {
  BulkPermissionItem,
  CreateRole,
  Role,
  UpdateRole,
} from '../../models/user-management/role.model';

@Injectable({ providedIn: 'root' })
export class RolesService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'user-management/roles';

  list(params: PaginationQuery) {
    return this.http.get<PaginatedResult<Role>>(this.base, params);
  }

  getById(id: number) {
    return this.http.get<Role>(`${this.base}/${id}`);
  }

  create(data: CreateRole) {
    return this.http.post<Role>(this.base, data);
  }

  update(id: number, data: UpdateRole) {
    return this.http.patch<Role>(`${this.base}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete<{ msg: string }>(`${this.base}/${id}`);
  }

  bulkPermissions(id: number, permissions: BulkPermissionItem[]) {
    return this.http.post<Array<Record<string, unknown>>>(`${this.base}/${id}/permissions/bulk`, {
      permissions,
    });
  }
}
