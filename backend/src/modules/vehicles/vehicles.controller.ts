import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { FindVehicleTireOverviewDto } from './dto/vehicle-tire-overview.dto';
import { CreateVehicleDto, FindVehicleDto, UpdateVehicleDto } from './dto/vehicle.dto';
import { VehiclesService } from './vehicles.service';

@ApiTags('Vehicles')
@ApiBearerAuth('token')
@Controller('')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  @Permissions(PERMISSIONS.VEHICLES.READ)
  findAll(@Query() query: FindVehicleDto) {
    return this.vehiclesService.findAll(query);
  }

  @Get('available-for-documents')
  @Permissions(PERMISSIONS.VEHICLES.READ)
  findAvailableForDocuments() {
    return this.vehiclesService.findAvailableForDocuments();
  }

  @Get(':id/tire-overview')
  @Permissions(PERMISSIONS.VEHICLES.READ)
  getTireOverview(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindVehicleTireOverviewDto,
  ) {
    return this.vehiclesService.getTireOverview(id, query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.VEHICLES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.VEHICLES.CREATE)
  create(@Body() dto: CreateVehicleDto) {
    return this.vehiclesService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.VEHICLES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVehicleDto) {
    return this.vehiclesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.VEHICLES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.remove(id);
  }
}
