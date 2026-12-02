import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import {
  CreateWarehouseStorageZoneDto,
  FindWarehouseStorageMovementsDto,
  FindWarehouseStorageZonesDto,
  UpdateWarehouseStorageZoneDto,
} from './dto/warehouse-storage-zone.dto';
import { WarehouseStorageZonesService } from './warehouse-storage-zones.service';

@ApiTags('Settings - Warehouse Storage Zones')
@ApiBearerAuth('token')
@Controller('')
export class WarehouseStorageZonesController {
  constructor(private readonly zonesService: WarehouseStorageZonesService) {}

  @Get()
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.READ)
  findAll(@Query() query: FindWarehouseStorageZonesDto) {
    return this.zonesService.findAll(query);
  }

  @Get('movements')
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.READ)
  findMovements(@Query() query: FindWarehouseStorageMovementsDto) {
    return this.zonesService.findMovements(query);
  }

  @Post()
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.CREATE)
  create(@Body() dto: CreateWarehouseStorageZoneDto) {
    return this.zonesService.create(dto);
  }

  @Patch(':id/restore')
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.UPDATE)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.zonesService.restore(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateWarehouseStorageZoneDto) {
    return this.zonesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.WAREHOUSE_STORAGE_ZONES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.zonesService.remove(id);
  }
}