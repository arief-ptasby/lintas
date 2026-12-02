import { Module } from '@nestjs/common';
import { TireTransactionBaHelper } from '../../common/helpers/tire-transaction-ba.helper';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';

@Module({
  controllers: [VehiclesController],
  providers: [VehiclesService, TireTransactionBaHelper],
  exports: [VehiclesService],
})
export class VehiclesModule {}
