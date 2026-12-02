import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { MutasiDetailPageComponent } from './mutasi/detail/mutasi-detail-page.component';
import { MutasiComponent } from './mutasi/mutasi.component';

export const mutasiRoutes: Routes = [
  {
    path: 'mutasi',
    component: MutasiComponent,
    canActivate: [permissionGuard(PERMISSIONS.MUTASI.READ)],
    data: { title: 'Lepas Pasang Ban' },
  },
  {
    path: 'mutasi/:vehicleId',
    component: MutasiDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.MUTASI.READ)],
    data: { title: 'Kelola Ban' },
  },
];
