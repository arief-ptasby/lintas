import { Routes } from '@nestjs/core';
import { WarehousePutawayModule } from './warehouse-putaway.module';

export const warehouse_putaway: Routes = [
  {
    path: 'warehouse-putaway',
    module: WarehousePutawayModule,
  },
];