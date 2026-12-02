import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { CreatePermissionDto, UpdatePermissionDto } from './dto/create-permission.dto';
import { PermissionsService, PermissionTreeNode } from './permissions.service';

@ApiTags('User Management - Permissions')
@ApiBearerAuth('token')
@Controller('')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.CREATE)
  @ApiOperation({ summary: 'Create a new permission' })
  create(@Body() createPermissionDto: CreatePermissionDto) {
    return this.permissionsService.create(createPermissionDto);
  }

  @Get('tree')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.READ)
  @ApiOperation({ summary: 'Get permission tree' })
  findTree(): Promise<PermissionTreeNode[]> {
    return this.permissionsService.findTree();
  }

  @Get()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.READ)
  @ApiOperation({ summary: 'Get all permissions' })
  findAll(@Query() query: PaginationDto) {
    return this.permissionsService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.READ)
  @ApiOperation({ summary: 'Get a permission by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.permissionsService.findOne(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.UPDATE)
  @ApiOperation({ summary: 'Update a permission' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updatePermissionDto: UpdatePermissionDto) {
    return this.permissionsService.update(id, updatePermissionDto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.PERMISSIONS.DELETE)
  @ApiOperation({ summary: 'Delete a permission' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.permissionsService.remove(id);
  }
}
