import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { BulkPermissionDto } from '../../../common/dto/bulk-permission.dto';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { AssignPermissionToRoleDto, CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';

@ApiTags('User Management - Roles')
@ApiBearerAuth('token')
@Controller('')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.CREATE)
  @ApiOperation({ summary: 'Create a new role' })
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.READ)
  @ApiOperation({ summary: 'Get all roles' })
  findAll(@Query() query: PaginationDto) {
    return this.rolesService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.READ)
  @ApiOperation({ summary: 'Get a role by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.UPDATE)
  @ApiOperation({ summary: 'Update a role' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.DELETE)
  @ApiOperation({ summary: 'Delete a role' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.UPDATE)
  @ApiOperation({ summary: 'Assign a permission to a role' })
  assignPermission(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignPermissionToRoleDto) {
    return this.rolesService.assignPermission(id, dto.permission_id);
  }

  @Delete(':id/permissions/:permissionId')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.UPDATE)
  @ApiOperation({ summary: 'Remove a permission from a role' })
  removePermission(@Param('id', ParseIntPipe) id: number, @Param('permissionId', ParseIntPipe) permissionId: number) {
    return this.rolesService.removePermission(id, permissionId);
  }

  @Post(':id/permissions/bulk')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.ROLES.UPDATE)
  @ApiOperation({ summary: 'Bulk assign/remove permissions for a role' })
  assignBulkPermissions(@Param('id', ParseIntPipe) id: number, @Body() bulkDto: BulkPermissionDto) {
    return this.rolesService.assignBulkPermissions(id, bulkDto);
  }
}
