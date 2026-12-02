import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { RotasiDetailPageComponent } from './rotasi/detail/rotasi-detail-page.component';
import { RotasiFormPageComponent } from './rotasi/form/rotasi-form-page.component';
import { RotasiComponent } from './rotasi/rotasi.component';

export const rotasiRoutes: Routes = [
  {
    path: 'rotasi',
    component: RotasiComponent,
    canActivate: [permissionGuard(PERMISSIONS.ROTASI.READ)],
    data: { title: 'Rotasi Ban' },
  },
  {
    path: 'rotasi/new',
    component: RotasiFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.ROTASI.CREATE)],
    data: { title: 'Tambah Rotasi' },
  },
  {
    path: 'rotasi/:id/edit',
    component: RotasiFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.ROTASI.UPDATE)],
    data: { title: 'Edit Rotasi' },
  },
  {
    path: 'rotasi/:id',
    component: RotasiDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.ROTASI.READ)],
    data: { title: 'Detail Rotasi' },
  },
];
