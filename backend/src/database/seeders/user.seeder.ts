import { PrismaClient } from '@prisma/client';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { Seeder } from './run-seeder';

async function copyRolePermissionsToUser(
  prisma: PrismaClient,
  user_id: number,
  role_id: number,
): Promise<void> {
  const rolePermissions = await prisma.rolePermission.findMany({
    where: { role_id },
  });

  if (rolePermissions.length === 0) {
    return;
  }

  await prisma.userPermission.createMany({
    data: rolePermissions.map((item) => ({
      user_id,
      permission_id: item.permission_id,
    })),
    skipDuplicates: true,
  });
}

export class UserSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding users...');

    const argon2 = await import('argon2');
    const password_hash = await argon2.hash('admin123');

    const superAdminRole = await prisma.role.findUniqueOrThrow({
      where: { name: 'super_admin' },
    });
    const userRole = await prisma.role.findUniqueOrThrow({
      where: { name: 'user' },
    });

    const admin = await prisma.user.upsert({
      where: { email: 'admin@lintas.local' },
      update: {
        role_id: superAdminRole.id,
        is_superadmin: true,
      },
      create: {
        email: 'admin@lintas.local',
        username: 'admin',
        password_hash,
        name: 'Admin Lintas Fleet',
        role_id: superAdminRole.id,
        is_superadmin: true,
      },
    });

    const user = await prisma.user.upsert({
      where: { email: 'user@lintas.local' },
      update: {
        role_id: userRole.id,
      },
      create: {
        email: 'user@lintas.local',
        username: 'user',
        password_hash,
        name: 'User',
        role_id: userRole.id,
      },
    });

    await prisma.userPermission.deleteMany({
      where: { user_id: { in: [admin.id, user.id] } },
    });

    await copyRolePermissionsToUser(prisma, admin.id, superAdminRole.id);
    await copyRolePermissionsToUser(prisma, user.id, userRole.id);

    console.log('Seed completed:', { admin: admin.username, user: user.username });
    console.log('Default permissions include:', PERMISSIONS.USER_MANAGEMENT.USERS.READ);
  }
}

export async function seedUsers(prisma: PrismaClient): Promise<void> {
  await new UserSeeder().run(prisma);
}
