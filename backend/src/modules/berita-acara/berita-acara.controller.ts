import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { FindBeritaAcaraDto } from './dto/find-berita-acara.dto';
import { BeritaAcaraService } from './berita-acara.service';

@ApiTags('Berita Acara')
@ApiBearerAuth('token')
@Controller('')
export class BeritaAcaraController {
  constructor(private readonly beritaAcaraService: BeritaAcaraService) {}

  @Get()
  @Permissions(PERMISSIONS.BERITA_ACARA.READ)
  findAll(@Query() query: FindBeritaAcaraDto) {
    return this.beritaAcaraService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.BERITA_ACARA.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.beritaAcaraService.findOne(id);
  }
}
