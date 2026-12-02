import { Module } from '@nestjs/common';
import { AxlesModule } from './axles/axles.module';
import { CompaniesModule } from './companies/companies.module';
import { DiChecklistItemsModule } from './di-checklist-items/di-checklist-items.module';
import { RegionalsModule } from './regionals/regionals.module';
import { TerminalsModule } from './terminals/terminals.module';
import { TireChecklistItemsModule } from './tire-checklist-items/tire-checklist-items.module';
import { TireSizesModule } from './tire-sizes/tire-sizes.module';
import { WarehousesModule } from './warehouses/warehouses.module';

@Module({
  imports: [
    RegionalsModule,
    TerminalsModule,
    CompaniesModule,
    AxlesModule,
    WarehousesModule,
    DiChecklistItemsModule,
    TireSizesModule,
    TireChecklistItemsModule,
  ],
})
export class SettingsModule {}
