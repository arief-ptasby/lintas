import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import {
  CreateTireChecklistItemDto,
  FindTireChecklistItemDto,
  UpdateTireChecklistItemDto,
} from './dto/tire-checklist-item.dto';
import { TireChecklistItemsService } from './tire-checklist-items.service';

@ApiTags('Settings - Tire Checklist Items')
@ApiBearerAuth('token')
@Controller('')
export class TireChecklistItemsController {
  constructor(private readonly tireChecklistItemsService: TireChecklistItemsService) {}

  @Get()
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.READ)
  findAll(@Query() query: FindTireChecklistItemDto) {
    return this.tireChecklistItemsService.findAll(query);
  }

  @Get('grouped')
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.READ)
  findGrouped() {
    return this.tireChecklistItemsService.findGrouped();
  }

  @Get(':id')
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tireChecklistItemsService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.CREATE)
  create(@Body() dto: CreateTireChecklistItemDto) {
    return this.tireChecklistItemsService.create(dto);
  }

  @Patch(':id/restore')
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.UPDATE)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.tireChecklistItemsService.restore(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTireChecklistItemDto) {
    return this.tireChecklistItemsService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.TIRE_CHECKLIST_ITEMS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tireChecklistItemsService.remove(id);
  }
}
