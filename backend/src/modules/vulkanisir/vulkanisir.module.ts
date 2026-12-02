import { Module } from '@nestjs/common';
import { VulkanisirController } from './vulkanisir.controller';
import { VulkanisirService } from './vulkanisir.service';

@Module({
  controllers: [VulkanisirController],
  providers: [VulkanisirService],
  exports: [VulkanisirService],
})
export class VulkanisirModule {}
