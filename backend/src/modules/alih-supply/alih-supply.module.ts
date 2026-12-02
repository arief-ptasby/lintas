import { Module } from '@nestjs/common';
import { AlihSupplyController } from './alih-supply.controller';
import { AlihSupplyService } from './alih-supply.service';

@Module({
  controllers: [AlihSupplyController],
  providers: [AlihSupplyService],
  exports: [AlihSupplyService],
})
export class AlihSupplyModule {}
