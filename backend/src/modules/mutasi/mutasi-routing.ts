import { Routes } from '@nestjs/core';
import { MutasiModule } from './mutasi.module';

export const mutasi: Routes = [
  {
    path: 'mutasi',
    module: MutasiModule,
  },
];
