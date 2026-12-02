import { Module } from '@nestjs/common';
import { AxlesController } from './axles.controller';
import { AxlesService } from './axles.service';

@Module({
  controllers: [AxlesController],
  providers: [AxlesService],
  exports: [AxlesService],
})
export class AxlesModule {}
