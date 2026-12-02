import { Routes } from '@nestjs/core';
import { VulkanisirModule } from './vulkanisir.module';

export const vulkanisir: Routes = [
  {
    path: 'vulkanisir',
    module: VulkanisirModule,
  },
];
