import { Routes } from '@nestjs/core';
import { AxlesModule } from './axles/axles.module';
import { CompaniesModule } from './companies/companies.module';
import { DiChecklistCategoriesModule } from './di-checklist-categories/di-checklist-categories.module';
import { DiChecklistItemsModule } from './di-checklist-items/di-checklist-items.module';
import { RegionalsModule } from './regionals/regionals.module';
import { SettingsModule } from './settings.module';
import { TerminalsModule } from './terminals/terminals.module';
import { TireChecklistItemsModule } from './tire-checklist-items/tire-checklist-items.module';
import { TireSizesModule } from './tire-sizes/tire-sizes.module';
import { WarehouseStorageZonesModule } from './warehouse-storage-zones/warehouse-storage-zones.module';
import { WarehousesModule } from './warehouses/warehouses.module';

export const settings: Routes = [
  {
    path: 'settings',
    module: SettingsModule,
    children: [
      { path: 'regionals', module: RegionalsModule },
      { path: 'terminals', module: TerminalsModule },
      { path: 'companies', module: CompaniesModule },
      { path: 'axles', module: AxlesModule },
      { path: 'warehouses', module: WarehousesModule },
      { path: 'warehouse-storage-zones', module: WarehouseStorageZonesModule },
      { path: 'di-checklist-categories', module: DiChecklistCategoriesModule },
      { path: 'di-checklist-items', module: DiChecklistItemsModule },
      { path: 'tire-sizes', module: TireSizesModule },
      { path: 'tire-checklist-items', module: TireChecklistItemsModule },
    ],
  },
];
