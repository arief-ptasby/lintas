import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '../../../common/constants/permissions.constant';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { BulkPermissionDto } from '../../../common/dto/bulk-permission.dto';
import { FindUserDto } from './dto/find-user.dto';
import { AssignPermissionToUserDto, AssignRoleToUserDto } from './dto/assign-rbac.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('User Management - Users')
@ApiBearerAuth('token')
@Controller('')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.READ)
  findAll(@Query() query: FindUserDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.CREATE)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  @Post(':id/roles')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)
  @ApiOperation({ summary: 'Assign a role to a user' })
  assignRole(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignRoleToUserDto) {
    return this.usersService.assignRole(id, dto);
  }

  @Post(':id/permissions')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)
  @ApiOperation({ summary: 'Assign a direct permission to a user' })
  assignPermission(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignPermissionToUserDto) {
    return this.usersService.assignPermission(id, dto);
  }

  @Delete(':id/permissions/:permissionId')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)
  @ApiOperation({ summary: 'Remove a direct permission from a user' })
  removePermission(@Param('id', ParseIntPipe) id: number, @Param('permissionId', ParseIntPipe) permissionId: number) {
    return this.usersService.removePermission(id, permissionId);
  }

  @Post(':id/permissions/bulk')
  @Permissions(PERMISSIONS.USER_MANAGEMENT.USERS.UPDATE)
  @ApiOperation({ summary: 'Bulk assign/remove permissions for a user' })
  assignBulkPermissions(@Param('id', ParseIntPipe) id: number, @Body() bulkDto: BulkPermissionDto) {
    return this.usersService.assignBulkPermissions(id, bulkDto);
  }
}
