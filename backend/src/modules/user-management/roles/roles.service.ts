import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { BulkPermissionDto, PermissionAction } from '../../../common/dto/bulk-permission.dto';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

@Injectable()
export class RolesService {
  private readonly roleInclude = {
    rolePermissions: {
      include: {
        permission: true,
      },
    },
  } satisfies Prisma.RoleInclude;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const existing = await this.prisma.role.findUnique({
      where: { name: createRoleDto.name },
    });
    if (existing) {
      throw new ConflictException('Role name already exists');
    }
    return this.prisma.role.create({
      data: {
        ...createRoleDto,
        is_system: false,
      },
    });
  }

  findAll(query: PaginationDto) {
    const where: Prisma.RoleWhereInput = query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { display_name: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {};

    return this.pagination.paginate(
      this.prisma.role,
      {
        where,
        include: this.roleInclude,
        orderBy: { created_at: 'desc' },
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.USER_MANAGEMENT.ROLES,
        entity: Role,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: this.roleInclude,
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);
    if (role.is_system && updateRoleDto.name && updateRoleDto.name !== role.name) {
      throw new ConflictException('System role name cannot be changed');
    }
    return this.prisma.role.update({
      where: { id },
      data: updateRoleDto,
      include: this.roleInclude,
    });
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    if (role.is_system) {
      throw new ConflictException('System role cannot be deleted');
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { role_id: id } });
      return tx.role.delete({ where: { id } });
    });
  }

  async assignPermission(roleId: number, permissionId: number) {
    await this.findOne(roleId);
    try {
      return await this.prisma.rolePermission.create({
        data: { role_id: roleId, permission_id: permissionId },
      });
    } catch {
      return { message: 'Permission already assigned to this role' };
    }
  }

  async removePermission(roleId: number, permissionId: number) {
    await this.findOne(roleId);
    return this.prisma.rolePermission.delete({
      where: {
        role_id_permission_id: { role_id: roleId, permission_id: permissionId },
      },
    });
  }

  async assignBulkPermissions(roleId: number, bulkDto: BulkPermissionDto) {
    const role = await this.findOne(roleId);
    const { permissions } = bulkDto;

    return this.prisma.$transaction(async (tx) => {
      const users = await tx.user.findMany({
        where: { role_id: role.id },
        select: { id: true },
      });
      const userIds = users.map((u) => u.id);
      const results: Array<Record<string, unknown>> = [];

      for (const item of permissions) {
        if (item.action === PermissionAction.ASSIGN) {
          try {
            const upsertResult = await tx.rolePermission.upsert({
              where: {
                role_id_permission_id: {
                  role_id: role.id,
                  permission_id: item.permission_id,
                },
              },
              update: {},
              create: {
                role_id: role.id,
                permission_id: item.permission_id,
              },
            });

            if (userIds.length > 0) {
              await tx.userPermission.createMany({
                data: userIds.map((userId) => ({
                  user_id: userId,
                  permission_id: item.permission_id,
                })),
                skipDuplicates: true,
              });
            }

            results.push({
              ...upsertResult,
              action: item.action,
              success: true,
            });
          } catch (error) {
            results.push({
              permission_id: item.permission_id,
              action: item.action,
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
            });
          }
        } else {
          try {
            await tx.rolePermission.delete({
              where: {
                role_id_permission_id: {
                  role_id: role.id,
                  permission_id: item.permission_id,
                },
              },
            });

            if (userIds.length > 0) {
              await tx.userPermission.deleteMany({
                where: {
                  user_id: { in: userIds },
                  permission_id: item.permission_id,
                },
              });
            }

            results.push({
              permission_id: item.permission_id,
              action: item.action,
              success: true,
            });
          } catch {
            results.push({
              permission_id: item.permission_id,
              action: item.action,
              success: true,
              note: 'Already removed',
            });
          }
        }
      }

      return results;
    });
  }
}
