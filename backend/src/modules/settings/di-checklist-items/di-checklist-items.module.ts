import { Module } from '@nestjs/common';
import { DiChecklistItemsController } from './di-checklist-items.controller';
import { DiChecklistItemsService } from './di-checklist-items.service';

@Module({
  controllers: [DiChecklistItemsController],
  providers: [DiChecklistItemsService],
  exports: [DiChecklistItemsService],
})
export class DiChecklistItemsModule {}
