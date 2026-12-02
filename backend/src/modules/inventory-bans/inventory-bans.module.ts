import { Module } from '@nestjs/common';
import { InventoryBansController } from './inventory-bans.controller';
import { InventoryBansService } from './inventory-bans.service';

@Module({
  controllers: [InventoryBansController],
  providers: [InventoryBansService],
  exports: [InventoryBansService],
})
export class InventoryBansModule {}
