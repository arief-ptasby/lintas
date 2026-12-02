import { Module } from '@nestjs/common';
import { TireSizesController } from './tire-sizes.controller';
import { TireSizesService } from './tire-sizes.service';

@Module({
  controllers: [TireSizesController],
  providers: [TireSizesService],
  exports: [TireSizesService],
})
export class TireSizesModule {}
