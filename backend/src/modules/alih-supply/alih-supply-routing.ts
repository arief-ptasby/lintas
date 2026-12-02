import { Routes } from '@nestjs/core';
import { AlihSupplyModule } from './alih-supply.module';

export const alih_supply: Routes = [
  {
    path: 'alih-supply',
    module: AlihSupplyModule,
  },
];
