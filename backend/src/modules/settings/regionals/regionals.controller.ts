import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CreateRegionalDto } from './dto/create-regional.dto';
import { FindRegionalDto } from './dto/find-regional.dto';
import { UpdateRegionalDto } from './dto/update-regional.dto';
import { RegionalsService } from './regionals.service';

@ApiTags('Regionals')
@ApiBearerAuth('token')
@Controller('')
export class RegionalsController {
  constructor(private readonly regionalsService: RegionalsService) {}

  @Get()
  @Permissions(PERMISSIONS.REGIONALS.READ)
  findAll(@Query() query: FindRegionalDto) {
    return this.regionalsService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.REGIONALS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.regionalsService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.REGIONALS.CREATE)
  create(@Body() dto: CreateRegionalDto) {
    return this.regionalsService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.REGIONALS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRegionalDto) {
    return this.regionalsService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.REGIONALS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.regionalsService.remove(id);
  }
}
