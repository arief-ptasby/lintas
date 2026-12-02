import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Permissions } from '../../common/decorators/permissions.decorator';
import {
  CreateInventoryBanDto,
  FindInventoryBanDto,
  UpdateInventoryBanDto,
} from './dto/inventory-ban.dto';
import { InventoryBansService } from './inventory-bans.service';

@ApiTags('Inventory Bans')
@ApiBearerAuth('token')
@Controller('')
export class InventoryBansController {
  constructor(private readonly inventoryBansService: InventoryBansService) {}

  @Get()
  @Permissions(PERMISSIONS.INVENTORY_BANS.READ)
  findAll(@Query() query: FindInventoryBanDto) {
    return this.inventoryBansService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.INVENTORY_BANS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryBansService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.INVENTORY_BANS.CREATE)
  create(@Body() dto: CreateInventoryBanDto) {
    return this.inventoryBansService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.INVENTORY_BANS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateInventoryBanDto) {
    return this.inventoryBansService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.INVENTORY_BANS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryBansService.remove(id);
  }
}
