import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { API_PATHS } from '../../../common/constants/api-paths.constant';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { PrismaPaginationService } from '../../../core/prisma/prisma-pagination.service';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/create-permission.dto';
import { Permission } from './entities/permission.entity';

export type PermissionTreeNode = {
  id: number;
  name: string;
  display_name: string | null;
  order: number;
  children: PermissionTreeNode[];
};

@Injectable()
export class PermissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pagination: PrismaPaginationService,
  ) {}

  async create(createPermissionDto: CreatePermissionDto) {
    const existing = await this.prisma.permission.findUnique({
      where: { name: createPermissionDto.name },
    });
    if (existing) {
      throw new ConflictException('Permission name already exists');
    }
    return this.prisma.permission.create({ data: createPermissionDto });
  }

  findAll(query: PaginationDto) {
    const where: Prisma.PermissionWhereInput = query.q
      ? {
          name: {
            contains: query.q,
            mode: 'insensitive',
          },
        }
      : {};

    return this.pagination.paginate(
      this.prisma.permission,
      {
        where,
        orderBy: { order: 'asc' },
      },
      {
        page: query.page,
        perPage: query.per_page,
        path: API_PATHS.USER_MANAGEMENT.PERMISSIONS,
        entity: Permission,
      },
      query as Record<string, unknown>,
    );
  }

  async findTree() {
    const permissions = await this.prisma.permission.findMany({
      where: { is_active: true },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });

    const byId = new Map<number, PermissionTreeNode>();
    const roots: PermissionTreeNode[] = [];

    for (const permission of permissions) {
      byId.set(permission.id, {
        id: permission.id,
        name: permission.name,
        display_name: permission.display_name,
        order: permission.order,
        children: [],
      });
    }

    for (const permission of permissions) {
      const node = byId.get(permission.id)!;
      if (permission.parent_id && byId.has(permission.parent_id)) {
        byId.get(permission.parent_id)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  async findOne(id: number) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
    });
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }
    return permission;
  }

  async update(id: number, updatePermissionDto: UpdatePermissionDto) {
    await this.findOne(id);
    return this.prisma.permission.update({
      where: { id },
      data: updatePermissionDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.permission.delete({ where: { id } });
  }
}
