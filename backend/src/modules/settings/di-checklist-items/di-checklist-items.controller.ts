import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { DiChecklistItemsService } from './di-checklist-items.service';
import {
  CreateDiChecklistItemDto,
  FindDiChecklistItemDto,
  UpdateDiChecklistItemDto,
} from './dto/di-checklist-item.dto';

@ApiTags('Settings - DI Checklist Items')
@ApiBearerAuth('token')
@Controller('')
export class DiChecklistItemsController {
  constructor(private readonly diChecklistItemsService: DiChecklistItemsService) {}

  @Get()
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.READ)
  findAll(@Query() query: FindDiChecklistItemDto) {
    return this.diChecklistItemsService.findAll(query);
  }

  @Get('grouped')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.READ)
  findGrouped() {
    return this.diChecklistItemsService.findGrouped();
  }

  @Get('critical-ids')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.READ)
  findCriticalItemCodes() {
    return this.diChecklistItemsService.findCriticalItemCodes();
  }

  @Get(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistItemsService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.CREATE)
  create(@Body() dto: CreateDiChecklistItemDto) {
    return this.diChecklistItemsService.create(dto);
  }

  @Patch(':id/restore')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.UPDATE)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistItemsService.restore(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDiChecklistItemDto) {
    return this.diChecklistItemsService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.DI_CHECKLIST_ITEMS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.diChecklistItemsService.remove(id);
  }
}
