import { Module } from '@nestjs/common';
import { DiChecklistCategoriesController } from './di-checklist-categories.controller';
import { DiChecklistCategoriesService } from './di-checklist-categories.service';

@Module({
  controllers: [DiChecklistCategoriesController],
  providers: [DiChecklistCategoriesService],
  exports: [DiChecklistCategoriesService],
})
export class DiChecklistCategoriesModule {}