import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { DiChecklistCategoriesService } from './di-checklist-categories.service';
import {
  CreateDiChecklistCategoryDto,
  FindDiChecklistCategoryDto,
  UpdateDiChecklistCategoryDto,
} from './dto/di-checklist-category.dto';

@ApiTags('Settings - DI Checklist Categories')
@ApiBearerAuth('token')
@Controller('')
export class DiChecklistCategoriesController {
  constructor(private readonly diChecklistCategoriesService: DiChecklistCategoriesService) {}

  @Get()
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.READ)
  findAll(@Query() query: FindDiChecklistCategoryDto) {
    return this.diChecklistCategoriesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistCategoriesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.CREATE)
  create(@Body() dto: CreateDiChecklistCategoryDto) {
    return this.diChecklistCategoriesService.create(dto);
  }

  @Patch(':id/restore')
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.UPDATE)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistCategoriesService.restore(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDiChecklistCategoryDto) {
    return this.diChecklistCategoriesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_CATEGORIES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistCategoriesService.remove(id);
  }
}