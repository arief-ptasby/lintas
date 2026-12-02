import { PrismaClient } from '@prisma/client';
import { PERMISSION_TREE, PermissionNode } from '../../common/constants/permissions.constant';
import { Seeder } from './run-seeder';

export class PermissionSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding permissions...');

    await this.seedRecursive(prisma, PERMISSION_TREE);

    await this.cleanupLegacyPermissions(prisma);

    console.log('  Permissions tree seeded.');
  }

  private async cleanupLegacyPermissions(prisma: PrismaClient): Promise<void> {
    const legacy = await prisma.permission.findMany({
      where: { name: { startsWith: 'master_regional.' } },
      select: { id: true },
    });

    if (legacy.length === 0) {
      return;
    }

    const ids = legacy.map((permission) => permission.id);

    await prisma.rolePermission.deleteMany({ where: { permission_id: { in: ids } } });
    await prisma.userPermission.deleteMany({ where: { permission_id: { in: ids } } });
    await prisma.permission.deleteMany({ where: { id: { in: ids } } });

    const legacyParent = await prisma.permission.findFirst({
      where: { name: 'master_regional' },
      select: { id: true },
    });

    if (legacyParent) {
      await prisma.permission.delete({ where: { id: legacyParent.id } }).catch(() => undefined);
    }
  }

  private async seedRecursive(
    prisma: PrismaClient,
    nodes: PermissionNode[],
    parent_id: number | null = null,
  ): Promise<void> {
    let order = 1;

    for (const node of nodes) {
      const permission = await prisma.permission.upsert({
        where: { name: node.slug },
        update: {
          parent_id,
          order,
          display_name: node.name,
          is_active: true,
        },
        create: {
          name: node.slug,
          parent_id,
          order,
          display_name: node.name,
          is_active: true,
        },
      });

      if (node.children?.length) {
        await this.seedRecursive(prisma, node.children, permission.id);
      }

      order++;
    }
  }
}

export async function seedPermissions(prisma: PrismaClient): Promise<void> {
  await new PermissionSeeder().run(prisma);
}
