import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CreateWarehouseDto, FindWarehouseDto, UpdateWarehouseDto } from './dto/warehouse.dto';
import { WarehousesService } from './warehouses.service';

@ApiTags('Settings - Warehouses')
@ApiBearerAuth('token')
@Controller('')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Get()
  @Permissions(PERMISSIONS.WAREHOUSES.READ)
  findAll(@Query() query: FindWarehouseDto) {
    return this.warehousesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.WAREHOUSES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.warehousesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.WAREHOUSES.CREATE)
  create(@Body() dto: CreateWarehouseDto) {
    return this.warehousesService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.WAREHOUSES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateWarehouseDto) {
    return this.warehousesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.WAREHOUSES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.warehousesService.remove(id);
  }
}
