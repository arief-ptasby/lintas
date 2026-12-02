import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { InventoryBanDetailPageComponent } from './inventory-bans/detail/inventory-ban-detail-page.component';
import { InventoryBanFormPageComponent } from './inventory-bans/form/inventory-ban-form-page.component';
import { InventoryBansComponent } from './inventory-bans/inventory-bans.component';

export const inventoryBansRoutes: Routes = [
  {
    path: 'inventory-ban',
    component: InventoryBansComponent,
    canActivate: [permissionGuard(PERMISSIONS.INVENTORY_BANS.READ)],
    data: { title: 'Data Ban' },
  },
  {
    path: 'inventory-ban/new',
    component: InventoryBanFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.INVENTORY_BANS.CREATE)],
    data: { title: 'Tambah Ban' },
  },
  {
    path: 'inventory-ban/:id/edit',
    component: InventoryBanFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.INVENTORY_BANS.UPDATE)],
    data: { title: 'Edit Ban' },
  },
  {
    path: 'inventory-ban/:id',
    component: InventoryBanDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.INVENTORY_BANS.READ)],
    data: { title: 'Detail Ban' },
  },
];
