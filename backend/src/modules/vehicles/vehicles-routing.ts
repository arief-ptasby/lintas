import { Routes } from '@nestjs/core';
import { VehiclesModule } from './vehicles.module';

export const vehicles: Routes = [
  {
    path: 'vehicles',
    module: VehiclesModule,
  },
];
