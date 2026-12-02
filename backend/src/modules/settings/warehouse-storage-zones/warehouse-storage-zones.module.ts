import { Module } from '@nestjs/common';
import { WarehouseStorageZonesController } from './warehouse-storage-zones.controller';
import { WarehouseStorageZonesService } from './warehouse-storage-zones.service';

@Module({
  controllers: [WarehouseStorageZonesController],
  providers: [WarehouseStorageZonesService],
  exports: [WarehouseStorageZonesService],
})
export class WarehouseStorageZonesModule {}