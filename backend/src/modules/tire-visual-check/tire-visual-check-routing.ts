import { Routes } from '@nestjs/core';
import { TireVisualCheckModule } from './tire-visual-check.module';

export const tire_visual_check: Routes = [
  {
    path: 'tire-visual-check',
    module: TireVisualCheckModule,
  },
];
