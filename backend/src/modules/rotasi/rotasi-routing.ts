import { Routes } from '@nestjs/core';
import { RotasiModule } from './rotasi.module';

export const rotasi: Routes = [
  {
    path: 'rotasi',
    module: RotasiModule,
  },
];
