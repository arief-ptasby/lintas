import { Routes } from '@nestjs/core';
import { InventoryBansModule } from './inventory-bans.module';

export const inventory_bans: Routes = [
  {
    path: 'inventory-bans',
    module: InventoryBansModule,
  },
];
