import { Module } from '@nestjs/common';
import { TireChecklistItemsController } from './tire-checklist-items.controller';
import { TireChecklistItemsService } from './tire-checklist-items.service';

@Module({
  controllers: [TireChecklistItemsController],
  providers: [TireChecklistItemsService],
  exports: [TireChecklistItemsService],
})
export class TireChecklistItemsModule {}
