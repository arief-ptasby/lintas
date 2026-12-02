import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { VehicleDetailPageComponent } from './vehicles/detail/vehicle-detail-page.component';
import { VehicleFormPageComponent } from './vehicles/form/vehicle-form-page.component';
import { VehiclesComponent } from './vehicles/vehicles.component';

export const vehiclesRoutes: Routes = [
  {
    path: 'vehicles',
    component: VehiclesComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLES.READ)],
    data: { title: 'Armada' },
  },
  {
    path: 'vehicles/new',
    component: VehicleFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLES.CREATE)],
    data: { title: 'Tambah Armada' },
  },
  {
    path: 'vehicles/:id/edit',
    component: VehicleFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLES.UPDATE)],
    data: { title: 'Edit Armada' },
  },
  {
    path: 'vehicles/:id',
    component: VehicleDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLES.READ)],
    data: { title: 'Detail Armada' },
  },
];
