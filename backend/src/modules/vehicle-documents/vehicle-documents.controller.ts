import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Permissions } from '../../common/decorators/permissions.decorator';
import {
  CreateVehicleDocumentDto,
  FindVehicleDocumentDto,
  UpdateVehicleDocumentDto,
} from './dto/vehicle-document.dto';
import { VehicleDocumentsService } from './vehicle-documents.service';

@ApiTags('Vehicle Documents')
@ApiBearerAuth('token')
@Controller('')
export class VehicleDocumentsController {
  constructor(private readonly vehicleDocumentsService: VehicleDocumentsService) {}

  @Get()
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.READ)
  findAll(@Query() query: FindVehicleDocumentDto) {
    return this.vehicleDocumentsService.findAll(query);
  }

  @Get('available-vehicles')
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.READ)
  findAvailableVehicles() {
    return this.vehicleDocumentsService.findAvailableVehicles();
  }

  @Get(':id')
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehicleDocumentsService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.CREATE)
  create(@Body() dto: CreateVehicleDocumentDto) {
    return this.vehicleDocumentsService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVehicleDocumentDto) {
    return this.vehicleDocumentsService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.VEHICLE_DOCUMENTS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.vehicleDocumentsService.remove(id);
  }
}
