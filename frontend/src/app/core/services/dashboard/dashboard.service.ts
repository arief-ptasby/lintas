import { Injectable, inject } from '@angular/core';
import { _HttpClient } from '@delon/theme';

import { DashboardSummary } from '../../models/dashboard/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(_HttpClient);
  private readonly base = 'dashboard';

  getSummary() {
    return this.http.get<DashboardSummary>(this.base);
  }
}
