import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { VehicleDocumentDetailPageComponent } from './vehicle-documents/detail/vehicle-document-detail-page.component';
import { VehicleDocumentFormPageComponent } from './vehicle-documents/form/vehicle-document-form-page.component';
import { VehicleDocumentsComponent } from './vehicle-documents/vehicle-documents.component';

export const vehicleDocumentsRoutes: Routes = [
  {
    path: 'vehicle-documents',
    component: VehicleDocumentsComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLE_DOCUMENTS.READ)],
    data: { title: 'Dokumen Kendaraan' },
  },
  {
    path: 'vehicle-documents/new',
    component: VehicleDocumentFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLE_DOCUMENTS.CREATE)],
    data: { title: 'Tambah Dokumen Kendaraan' },
  },
  {
    path: 'vehicle-documents/:id/edit',
    component: VehicleDocumentFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLE_DOCUMENTS.UPDATE)],
    data: { title: 'Edit Dokumen Kendaraan' },
  },
  {
    path: 'vehicle-documents/:id',
    component: VehicleDocumentDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.VEHICLE_DOCUMENTS.READ)],
    data: { title: 'Detail Dokumen Kendaraan' },
  },
];
