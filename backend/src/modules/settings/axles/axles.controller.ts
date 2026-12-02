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
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { AxlesService } from './axles.service';
import { AddAxlePositionDto, CreateAxleDto, FindAxleDto, UpdateAxleDto } from './dto/axle.dto';

@ApiTags('Settings - Axles')
@ApiBearerAuth('token')
@Controller('')
export class AxlesController {
  constructor(private readonly axlesService: AxlesService) {}

  @Get()
  @Permissions(PERMISSIONS.AXLES.READ)
  findAll(@Query() query: FindAxleDto) {
    return this.axlesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.AXLES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.axlesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.AXLES.CREATE)
  create(@Body() dto: CreateAxleDto) {
    return this.axlesService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.AXLES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAxleDto) {
    return this.axlesService.update(id, dto);
  }

  @Post(':id/positions')
  @Permissions(PERMISSIONS.AXLES.UPDATE)
  addPosition(@Param('id', ParseIntPipe) id: number, @Body() dto: AddAxlePositionDto) {
    return this.axlesService.addPosition(id, dto);
  }

  @Delete(':id/positions/:name')
  @Permissions(PERMISSIONS.AXLES.UPDATE)
  removePosition(@Param('id', ParseIntPipe) id: number, @Param('name') name: string) {
    return this.axlesService.removePosition(id, name);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.AXLES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.axlesService.remove(id);
  }
}
