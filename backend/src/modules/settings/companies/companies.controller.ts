import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto, FindCompanyDto, UpdateCompanyDto } from './dto/company.dto';

@ApiTags('Settings - Companies')
@ApiBearerAuth('token')
@Controller('')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get()
  @Permissions(PERMISSIONS.COMPANIES.READ)
  findAll(@Query() query: FindCompanyDto) {
    return this.companiesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.COMPANIES.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.COMPANIES.CREATE)
  create(@Body() dto: CreateCompanyDto) {
    return this.companiesService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.COMPANIES.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCompanyDto) {
    return this.companiesService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.COMPANIES.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.remove(id);
  }
}
