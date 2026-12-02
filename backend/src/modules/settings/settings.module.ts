import { Module } from '@nestjs/common';
import { AxlesModule } from './axles/axles.module';
import { CompaniesModule } from './companies/companies.module';
import { DiChecklistCategoriesModule } from './di-checklist-categories/di-checklist-categories.module';
import { DiChecklistItemsModule } from './di-checklist-items/di-checklist-items.module';
import { RegionalsModule } from './regionals/regionals.module';
import { TerminalsModule } from './terminals/terminals.module';
import { TireChecklistItemsModule } from './tire-checklist-items/tire-checklist-items.module';
import { TireSizesModule } from './tire-sizes/tire-sizes.module';
import { WarehouseStorageZonesModule } from './warehouse-storage-zones/warehouse-storage-zones.module';
import { WarehousesModule } from './warehouses/warehouses.module';

@Module({
  imports: [
    RegionalsModule,
    TerminalsModule,
    CompaniesModule,
    AxlesModule,
    WarehousesModule,
    WarehouseStorageZonesModule,
    DiChecklistCategoriesModule,
    DiChecklistItemsModule,
    TireSizesModule,
    TireChecklistItemsModule,
  ],
})
export class SettingsModule {}
