import { Routes } from '@angular/router';
import { PERMISSIONS, permissionGuard } from '@core';

import { AxlesComponent } from './axles/axles.component';
import { AxleDetailPageComponent } from './axles/detail/axle-detail-page.component';
import { AxleFormPageComponent } from './axles/form/axle-form-page.component';
import { CompaniesComponent } from './companies/companies.component';
import { CompanyDetailPageComponent } from './companies/detail/company-detail-page.component';
import { CompanyFormPageComponent } from './companies/form/company-form-page.component';
import { DiChecklistComponent } from './di-checklist/di-checklist.component';
import { RegionalDetailPageComponent } from './regionals/detail/regional-detail-page.component';
import { RegionalFormPageComponent } from './regionals/form/regional-form-page.component';
import { RegionalsComponent } from './regionals/regionals.component';
import { TerminalDetailPageComponent } from './terminals/detail/terminal-detail-page.component';
import { TerminalFormPageComponent } from './terminals/form/terminal-form-page.component';
import { TerminalsComponent } from './terminals/terminals.component';
import { TireChecklistComponent } from './tire-checklist/tire-checklist.component';
import { TireSizesComponent } from './tire-sizes/tire-sizes.component';
import { WarehouseDetailPageComponent } from './warehouses/detail/warehouse-detail-page.component';
import { WarehouseFormPageComponent } from './warehouses/form/warehouse-form-page.component';
import { WarehousesComponent } from './warehouses/warehouses.component';

export const settingsRoutes: Routes = [
  {
    path: 'regionals',
    component: RegionalsComponent,
    canActivate: [permissionGuard(PERMISSIONS.REGIONALS.READ)],
    data: { title: 'Regional' },
  },
  {
    path: 'regionals/new',
    component: RegionalFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.REGIONALS.CREATE)],
    data: { title: 'Tambah Regional' },
  },
  {
    path: 'regionals/:id/edit',
    component: RegionalFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.REGIONALS.UPDATE)],
    data: { title: 'Edit Regional' },
  },
  {
    path: 'regionals/:id',
    component: RegionalDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.REGIONALS.READ)],
    data: { title: 'Detail Regional' },
  },
  {
    path: 'terminals',
    component: TerminalsComponent,
    canActivate: [permissionGuard(PERMISSIONS.TERMINALS.READ)],
    data: { title: 'Terminal' },
  },
  {
    path: 'terminals/new',
    component: TerminalFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.TERMINALS.CREATE)],
    data: { title: 'Tambah Terminal' },
  },
  {
    path: 'terminals/:id/edit',
    component: TerminalFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.TERMINALS.UPDATE)],
    data: { title: 'Edit Terminal' },
  },
  {
    path: 'terminals/:id',
    component: TerminalDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.TERMINALS.READ)],
    data: { title: 'Detail Terminal' },
  },
  {
    path: 'companies',
    component: CompaniesComponent,
    canActivate: [permissionGuard(PERMISSIONS.COMPANIES.READ)],
    data: { title: 'Perusahaan' },
  },
  {
    path: 'companies/new',
    component: CompanyFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.COMPANIES.CREATE)],
    data: { title: 'Tambah Perusahaan' },
  },
  {
    path: 'companies/:id/edit',
    component: CompanyFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.COMPANIES.UPDATE)],
    data: { title: 'Edit Perusahaan' },
  },
  {
    path: 'companies/:id',
    component: CompanyDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.COMPANIES.READ)],
    data: { title: 'Detail Perusahaan' },
  },
  {
    path: 'axles',
    component: AxlesComponent,
    canActivate: [permissionGuard(PERMISSIONS.AXLES.READ)],
    data: { title: 'Master Sumbu & Posisi' },
  },
  {
    path: 'axles/:id',
    component: AxleDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.AXLES.READ)],
    data: { title: 'Spesifikasi Sumbu' },
  },
  {
    path: 'axles/:id/edit',
    component: AxleFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.AXLES.UPDATE)],
    data: { title: 'Edit Konfigurasi Axle' },
  },
  {
    path: 'warehouses',
    component: WarehousesComponent,
    canActivate: [permissionGuard(PERMISSIONS.WAREHOUSES.READ)],
    data: { title: 'Gudang' },
  },
  {
    path: 'warehouses/new',
    component: WarehouseFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.WAREHOUSES.CREATE)],
    data: { title: 'Tambah Gudang' },
  },
  {
    path: 'warehouses/:id/edit',
    component: WarehouseFormPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.WAREHOUSES.UPDATE)],
    data: { title: 'Edit Gudang' },
  },
  {
    path: 'warehouses/:id',
    component: WarehouseDetailPageComponent,
    canActivate: [permissionGuard(PERMISSIONS.WAREHOUSES.READ)],
    data: { title: 'Detail Gudang' },
  },
  {
    path: 'di-checklist',
    component: DiChecklistComponent,
    canActivate: [permissionGuard(PERMISSIONS.DI_CHECKLIST_ITEMS.READ)],
    data: { title: 'Checklist DI' },
  },
  {
    path: 'tire-sizes',
    component: TireSizesComponent,
    canActivate: [permissionGuard(PERMISSIONS.TIRE_SIZES.READ)],
    data: { title: 'Ukuran Ban' },
  },
  {
    path: 'tire-checklist',
    component: TireChecklistComponent,
    canActivate: [permissionGuard(PERMISSIONS.TIRE_CHECKLIST_ITEMS.READ)],
    data: { title: 'Checklist Ban' },
  },
];
