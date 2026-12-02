import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { TireVisualCheckDetailPageComponent } from './tire-visual-check/detail/tire-visual-check-detail-page.component';
import { TireVisualCheckFormPageComponent } from './tire-visual-check/form/tire-visual-check-form-page.component';
import { TireVisualCheckComponent } from './tire-visual-check/tire-visual-check.component';

export const tireVisualCheckRoutes: Routes = [
  {
    path: 'tire-visual-check',
    component: TireVisualCheckComponent,
    canActivate: [permissionGuard(PERMISSIONS.TIRE_VISUAL_CHECK.READ)],
    data: { title: 'Tire Visual Check' },
  },
  {
    path: 'tire-visual-check/new',
    component: TireVisualCheckFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.TIRE_VISUAL_CHECK.CREATE)],
    data: { title: 'Tambah TVC' },
  },
  {
    path: 'tire-visual-check/:id',
    component: TireVisualCheckDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.TIRE_VISUAL_CHECK.READ)],
    data: { title: 'Detail TVC' },
  },
];
