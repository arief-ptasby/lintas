import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { PermissionTreeNode } from '../../models/user-management/role.model';

@Injectable({ providedIn: 'root' })
export class PermissionsService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'user-management/permissions';

  getTree() {
    return this.http.get<PermissionTreeNode[]>(`${this.base}/tree`);
  }
}
