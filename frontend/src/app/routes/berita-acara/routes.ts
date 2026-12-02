import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { BeritaAcaraComponent } from './berita-acara/berita-acara.component';
import { BeritaAcaraDetailPageComponent } from './berita-acara/detail/berita-acara-detail-page.component';

export const beritaAcaraRoutes: Routes = [
  {
    path: 'berita-acara',
    component: BeritaAcaraComponent,
    canActivate: [permissionGuard(PERMISSIONS.BERITA_ACARA.READ)],
    data: { title: 'Berita Acara' },
  },
  {
    path: 'berita-acara/:id',
    component: BeritaAcaraDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.BERITA_ACARA.READ)],
    data: { title: 'Detail Berita Acara' },
  },
];
