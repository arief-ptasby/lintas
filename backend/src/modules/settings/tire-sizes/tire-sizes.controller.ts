import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CreateTireSizeDto, FindTireSizeDto, UpdateTireSizeDto } from './dto/tire-size.dto';
import { TireSizesService } from './tire-sizes.service';

@ApiTags('Settings - Tire Sizes')
@ApiBearerAuth('token')
@Controller('')
export class TireSizesController {
  constructor(private readonly tireSizesService: TireSizesService) {}

  @Get()
  @Permissions(PERMISSIONS.TIRE_SIZES.READ)
  findAll(@Query() query: FindTireSizeDto) {
    return this.tireSizesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.TIRE_SIZES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tireSizesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.TIRE_SIZES.CREATE)
  create(@Body() dto: CreateTireSizeDto) {
    return this.tireSizesService.create(dto);
  }

  @Patch(':id/restore')
  @Permissions(PERMISSIONS.TIRE_SIZES.UPDATE)
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.tireSizesService.restore(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.TIRE_SIZES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTireSizeDto) {
    return this.tireSizesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.TIRE_SIZES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tireSizesService.remove(id);
  }
}
