import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CreateTerminalDto, FindTerminalDto, UpdateTerminalDto } from './dto/terminal.dto';
import { TerminalsService } from './terminals.service';

@ApiTags('Settings - Terminals')
@ApiBearerAuth('token')
@Controller('')
export class TerminalsController {
  constructor(private readonly terminalsService: TerminalsService) {}

  @Get()
  @Permissions(PERMISSIONS.TERMINALS.READ)
  findAll(@Query() query: FindTerminalDto) {
    return this.terminalsService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.TERMINALS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.terminalsService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.TERMINALS.CREATE)
  create(@Body() dto: CreateTerminalDto) {
    return this.terminalsService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.TERMINALS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTerminalDto) {
    return this.terminalsService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.TERMINALS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.terminalsService.remove(id);
  }
}
