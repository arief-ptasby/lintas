import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { VulkanisirDetailPageComponent } from './vulkanisir/detail/vulkanisir-detail-page.component';
import { VulkanisirFormPageComponent } from './vulkanisir/form/vulkanisir-form-page.component';
import { VulkanisirComponent } from './vulkanisir/vulkanisir.component';

export const vulkanisirRoutes: Routes = [
  {
    path: 'vulkanisir',
    component: VulkanisirComponent,
    canActivate: [permissionGuard(PERMISSIONS.VULKANISIR.READ)],
    data: { title: 'Vulkanisir' },
  },
  {
    path: 'vulkanisir/new',
    component: VulkanisirFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VULKANISIR.CREATE)],
    data: { title: 'Kirim Vulkanisir' },
  },
  {
    path: 'vulkanisir/:id/edit',
    component: VulkanisirFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VULKANISIR.UPDATE)],
    data: { title: 'Edit Vulkanisir' },
  },
  {
    path: 'vulkanisir/:id',
    component: VulkanisirDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VULKANISIR.READ)],
    data: { title: 'Detail Vulkanisir' },
  },
];
