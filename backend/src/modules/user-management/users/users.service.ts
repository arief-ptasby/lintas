import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as argon2 from 'argon2';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { BulkPermissionDto, PermissionAction } from '../../../common/dto/bulk-permission.dto';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { AssignPermissionToUserDto, AssignRoleToUserDto } from './dto/assign-rbac.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { FindUserDto } from './dto/find-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly userSelect = {
    id: true,
    email: true,
    username: true,
    name: true,
    phone: true,
    position: true,
    regional_id: true,
    terminal_id: true,
    regional: {
      select: { id: true, code: true, name: true },
    },
    terminal: {
      select: { id: true, code: true, name: true },
    },
    role_id: true,
    role: {
      select: {
        id: true,
        name: true,
        display_name: true,
        is_super: true,
      },
    },
    is_active: true,
    is_superadmin: true,
    last_login_at: true,
    created_at: true,
    updated_at: true,
  } satisfies Prisma.UserSelect;

  private readonly userInclude = {
    role: {
      include: {
        rolePermissions: {
          include: { permission: true },
        },
      },
    },
    userPermissions: {
      include: { permission: true },
    },
    regional: {
      select: { id: true, code: true, name: true },
    },
    terminal: {
      select: { id: true, code: true, name: true },
    },
  } satisfies Prisma.UserInclude;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  async findAll(query: FindUserDto) {
    const where: Prisma.UserWhereInput = {};

    if (query.q) {
      where.OR = [
        { name: { contains: query.q, mode: 'insensitive' } },
        { email: { contains: query.q, mode: 'insensitive' } },
        { username: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    if (query.regional_id) {
      where.regional_id = query.regional_id;
    }

    if (query.terminal_id) {
      where.terminal_id = query.terminal_id;
    }

    return this.pagination.paginate(
      this.prisma.user,
      {
        where,
        orderBy: { created_at: 'desc' },
        select: this.userSelect,
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.USER_MANAGEMENT.USERS,
        entity: User,
      },
      query as Record<string, unknown>,
    );
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: this.userInclude,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async create(dto: CreateUserDto) {
    if (await this.findByUsername(dto.username)) {
      throw new ConflictException('Username already exists');
    }
    if (await this.findByEmail(dto.email)) {
      throw new ConflictException('Email already exists');
    }

    await this.validateRegionalTerminal(dto.regional_id, dto.terminal_id);

    const password_hash = await argon2.hash(dto.password);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          password_hash,
          name: dto.name,
          phone: dto.phone,
          position: dto.position,
          regional_id: dto.regional_id,
          terminal_id: dto.terminal_id,
          role_id: dto.role_id,
          is_superadmin: dto.is_superadmin ?? false,
        },
        select: this.userSelect,
      });

      const rolePermissions = await tx.rolePermission.findMany({
        where: { role_id: dto.role_id },
      });

      if (rolePermissions.length > 0) {
        await tx.userPermission.createMany({
          data: rolePermissions.map((rp) => ({
            user_id: user.id,
            permission_id: rp.permission_id,
          })),
          skipDuplicates: true,
        });
      }

      return user;
    });
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);

    if (dto.regional_id !== undefined || dto.terminal_id !== undefined) {
      const current = await this.prisma.user.findUnique({
        where: { id },
        select: { regional_id: true, terminal_id: true },
      });
      await this.validateRegionalTerminal(
        dto.regional_id === undefined ? current?.regional_id ?? undefined : dto.regional_id ?? undefined,
        dto.terminal_id === undefined ? current?.terminal_id ?? undefined : dto.terminal_id ?? undefined,
      );
    }

    const data: Prisma.UserUpdateInput = {};
    if (dto.email) data.email = dto.email;
    if (dto.name) data.name = dto.name;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.position !== undefined) data.position = dto.position;
    if (dto.regional_id !== undefined) {
      data.regional = dto.regional_id
        ? { connect: { id: dto.regional_id } }
        : { disconnect: true };
    }
    if (dto.terminal_id !== undefined) {
      data.terminal = dto.terminal_id
        ? { connect: { id: dto.terminal_id } }
        : { disconnect: true };
    }
    if (dto.role_id) data.role = { connect: { id: dto.role_id } };
    if (dto.is_active !== undefined) data.is_active = dto.is_active;
    if (dto.is_superadmin !== undefined) data.is_superadmin = dto.is_superadmin;
    if (dto.password) data.password_hash = await argon2.hash(dto.password);

    return this.prisma.user.update({
      where: { id },
      data,
      select: this.userSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.$transaction(async (tx) => {
      await tx.userPermission.deleteMany({ where: { user_id: id } });
      await tx.user.delete({ where: { id } });
      return { msg: 'ok' };
    });
  }

  async assignRole(userId: number, dto: AssignRoleToUserDto) {
    await this.findOne(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { role_id: dto.role_id },
      select: this.userSelect,
    });
  }

  async assignPermission(userId: number, dto: AssignPermissionToUserDto) {
    await this.findOne(userId);
    try {
      return await this.prisma.userPermission.create({
        data: {
          user_id: userId,
          permission_id: dto.permission_id,
        },
      });
    } catch {
      return { message: 'Permission already assigned to this user' };
    }
  }

  async removePermission(userId: number, permissionId: number) {
    await this.findOne(userId);
    return this.prisma.userPermission.delete({
      where: {
        user_id_permission_id: { user_id: userId, permission_id: permissionId },
      },
    });
  }

  async assignBulkPermissions(userId: number, bulkDto: BulkPermissionDto) {
    await this.findOne(userId);
    const { permissions } = bulkDto;

    return this.prisma.$transaction(async (tx) => {
      const results: Array<Record<string, unknown>> = [];

      for (const item of permissions) {
        if (item.action === PermissionAction.ASSIGN) {
          try {
            results.push(
              await tx.userPermission.upsert({
                where: {
                  user_id_permission_id: {
                    user_id: userId,
                    permission_id: item.permission_id,
                  },
                },
                update: {},
                create: {
                  user_id: userId,
                  permission_id: item.permission_id,
                },
              }),
            );
          } catch {
            // ignore duplicate failures
          }
        } else {
          try {
            results.push(
              await tx.userPermission.delete({
                where: {
                  user_id_permission_id: {
                    user_id: userId,
                    permission_id: item.permission_id,
                  },
                },
              }),
            );
          } catch {
            // ignore missing rows
          }
        }
      }

      return results;
    });
  }

  async touchLastLogin(userId: number) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { last_login_at: new Date() },
    });
  }

  private async validateRegionalTerminal(regionalId?: number, terminalId?: number) {
    if (terminalId && !regionalId) {
      throw new ConflictException('regional_id is required when terminal_id is set');
    }

    if (terminalId) {
      const terminal = await this.prisma.terminal.findUnique({
        where: { id: terminalId },
        select: { regional_id: true, is_active: true },
      });

      if (!terminal || !terminal.is_active) {
        throw new ConflictException('Terminal not found');
      }

      if (regionalId && terminal.regional_id !== regionalId) {
        throw new ConflictException('Terminal does not belong to the selected regional');
      }
    }

    if (regionalId) {
      const regional = await this.prisma.regional.findUnique({
        where: { id: regionalId },
        select: { is_active: true },
      });

      if (!regional || !regional.is_active) {
        throw new ConflictException('Regional not found');
      }
    }
  }

  private findByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  private findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
