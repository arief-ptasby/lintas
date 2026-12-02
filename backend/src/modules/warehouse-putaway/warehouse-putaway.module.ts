import { Module } from '@nestjs/common';
import { WarehousePutawayController } from './warehouse-putaway.controller';
import { WarehousePutawayService } from './warehouse-putaway.service';

@Module({
  controllers: [WarehousePutawayController],
  providers: [WarehousePutawayService],
})
export class WarehousePutawayModule {}