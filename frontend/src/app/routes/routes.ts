import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard, startPageGuard } from '@core';
import { authSimpleCanActivate, authSimpleCanActivateChild } from '@delon/auth';

import { LayoutBasic } from '../layout';
import { alihSupplyRoutes } from './alih-supply/routes';
import { BeritaAcaraPrintPageComponent } from './berita-acara/berita-acara/print/berita-acara-print-page.component';
import { beritaAcaraRoutes } from './berita-acara/routes';
import { DashboardComponent } from './dashboard/dashboard.component';
import { inventoryBansRoutes } from './inventory-bans/routes';
import { MutasiPrintPageComponent } from './mutasi/mutasi/print/mutasi-print-page.component';
import { mutasiRoutes } from './mutasi/routes';
import { rotasiRoutes } from './rotasi/routes';
import { settingsRoutes } from './settings/routes';
import { tireVisualCheckRoutes } from './tire-visual-check/routes';
import { TireVisualCheckPrintPageComponent } from './tire-visual-check/tire-visual-check/print/tire-visual-check-print-page.component';
import { usersRoutes } from './user-management/routes';
import { vehicleDocumentsRoutes } from './vehicle-documents/routes';
import { vehiclesRoutes } from './vehicles/routes';
import { vulkanisirRoutes } from './vulkanisir/routes';
import { warehousePutawayRoutes } from './warehouse-putaway/routes';

export const routes: Routes = [
  // Print sheet must sit outside LayoutBasic so sidebar/header are not in the DOM.
  {
    path: 'tire-visual-check/:id/print',
    component: TireVisualCheckPrintPageComponent,
    canActivate: [
      startPageGuard,
      authSimpleCanActivate,
      permissionGuard(PERMISSIONS.TIRE_VISUAL_CHECK.READ),
    ],
    data: { title: 'Cetak TVC' },
  },
  {
    path: 'berita-acara/:id/print',
    component: BeritaAcaraPrintPageComponent,
    canActivate: [
      startPageGuard,
      authSimpleCanActivate,
      permissionGuard(PERMISSIONS.BERITA_ACARA.READ),
    ],
    data: { title: 'Cetak Berita Acara' },
  },
  {
    path: 'mutasi/logs/:logId/print',
    component: MutasiPrintPageComponent,
    canActivate: [startPageGuard, authSimpleCanActivate, permissionGuard(PERMISSIONS.MUTASI.READ)],
    data: { title: 'Cetak Mutasi' },
  },
  {
    path: '',
    component: LayoutBasic,
    canActivate: [startPageGuard, authSimpleCanActivate],
    canActivateChild: [authSimpleCanActivateChild],
    data: {},
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [permissionGuard(PERMISSIONS.DASHBOARD.READ)],
        data: { title: 'Dashboard' },
      },
      ...usersRoutes,
      ...settingsRoutes,
      ...vehiclesRoutes,
      ...inventoryBansRoutes,
      ...mutasiRoutes,
      ...tireVisualCheckRoutes,
      ...rotasiRoutes,
      ...vulkanisirRoutes,
      ...warehousePutawayRoutes,
      ...alihSupplyRoutes,
      ...beritaAcaraRoutes,
      ...vehicleDocumentsRoutes,
    ],
  },
  { path: '', loadChildren: () => import('./passport/routes').then((m) => m.routes) },
  { path: 'exception', loadChildren: () => import('./exception/routes').then((m) => m.routes) },
  { path: '**', redirectTo: 'exception/404' },
];
