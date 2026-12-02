import { Routes } from '@nestjs/core';
import { DashboardModule } from './dashboard.module';

export const dashboard: Routes = [
  {
    path: 'dashboard',
    module: DashboardModule,
  },
];
