import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { AlihSupplyComponent } from './alih-supply/alih-supply.component';
import { AlihSupplyDetailPageComponent } from './alih-supply/detail/alih-supply-detail-page.component';
import { AlihSupplyFormPageComponent } from './alih-supply/form/alih-supply-form-page.component';

export const alihSupplyRoutes: Routes = [
  {
    path: 'alih-supply',
    component: AlihSupplyComponent,
    canActivate: [permissionGuard(PERMISSIONS.ALIH_SUPPLY.READ)],
    data: { title: 'Alih Supply MT' },
  },
  {
    path: 'alih-supply/new',
    component: AlihSupplyFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.ALIH_SUPPLY.CREATE)],
    data: { title: 'Ajukan Alih Supply' },
  },
  {
    path: 'alih-supply/:id',
    component: AlihSupplyDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.ALIH_SUPPLY.READ)],
    data: { title: 'Detail Alih Supply' },
  },
];
