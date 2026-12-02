import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { WarehousePutawayPageComponent } from './warehouse-putaway-page.component';

export const warehousePutawayRoutes: Routes = [
  {
    path: 'warehouse-putaway',
    component: WarehousePutawayPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.WAREHOUSE_PUTAWAY.READ)],
    data: { title: 'Putaway Gudang' },
  },
];