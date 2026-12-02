import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../core/prisma/prisma.service';

const userWithPermissionsInclude = {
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
} satisfies Prisma.UserInclude;

export type UserWithPermissions = Prisma.UserGetPayload<{
  include: typeof userWithPermissionsInclude;
}>;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
      include: userWithPermissionsInclude,
    });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: userWithPermissionsInclude,
    });
  }

  findById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      include: userWithPermissionsInclude,
    });
  }

  findDefaultRole() {
    return this.prisma.role.findUnique({ where: { name: 'user' } });
  }

  createUser(data: {
    email: string;
    username: string;
    password_hash: string;
    name: string;
    role_id: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data,
        include: userWithPermissionsInclude,
      });

      const rolePermissions = await tx.rolePermission.findMany({
        where: { role_id: data.role_id },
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

      return tx.user.findUniqueOrThrow({
        where: { id: user.id },
        include: userWithPermissionsInclude,
      });
    });
  }

  createRefreshToken(data: { token: string; user_id: number; expires_at: Date }) {
    return this.prisma.refreshToken.create({ data });
  }

  findRefreshToken(token: string) {
    return this.prisma.refreshToken.findUnique({
      where: { token },
      include: {
        user: {
          include: userWithPermissionsInclude,
        },
      },
    });
  }

  deleteRefreshToken(token: string) {
    return this.prisma.refreshToken.delete({ where: { token } });
  }

  deleteUserRefreshTokens(userId: number) {
    return this.prisma.refreshToken.deleteMany({ where: { user_id: userId } });
  }

  findAllPermissionNames() {
    return this.prisma.permission.findMany({
      select: { name: true },
      orderBy: { name: 'asc' },
    });
  }
}
