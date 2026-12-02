import { PrismaClient } from '@prisma/client';
import { Seeder } from './run-seeder';

const ROLES = [
  {
    name: 'super_admin',
    display_name: 'Super Admin',
    description: 'Superadmin with full access',
    is_system: true,
    is_super: true,
  },
  {
    name: 'admin',
    display_name: 'Administrator',
    description: 'Administrator',
    is_system: true,
    is_super: false,
  },
  {
    name: 'user',
    display_name: 'Standard User',
    description: 'Standard user',
    is_system: true,
    is_super: false,
  },
] as const;

export class RoleSeeder implements Seeder {
  async run(prisma: PrismaClient): Promise<void> {
    console.log('Seeding roles...');

    const roleRecords = [];

    for (const role of ROLES) {
      const record = await prisma.role.upsert({
        where: { name: role.name },
        update: {
          display_name: role.display_name,
          description: role.description,
          is_system: role.is_system,
          is_super: role.is_super,
        },
        create: role,
      });
      roleRecords.push(record);
    }

    const superAdminRole = roleRecords.find((role) => role.name === 'super_admin')!;
    const adminRole = roleRecords.find((role) => role.name === 'admin')!;
    const userRole = roleRecords.find((role) => role.name === 'user')!;

    const allPermissions = await prisma.permission.findMany({ where: { is_active: true } });

    for (const permission of allPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          role_id_permission_id: {
            role_id: superAdminRole.id,
            permission_id: permission.id,
          },
        },
        update: {},
        create: {
          role_id: superAdminRole.id,
          permission_id: permission.id,
        },
      });
    }

    const userReadPermissions = allPermissions.filter((permission) =>
      permission.name.endsWith('.read'),
    );

    for (const permission of userReadPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          role_id_permission_id: {
            role_id: userRole.id,
            permission_id: permission.id,
          },
        },
        update: {},
        create: {
          role_id: userRole.id,
          permission_id: permission.id,
        },
      });
    }

    for (const permission of allPermissions.filter(
      (item) =>
        item.name.startsWith('dashboard.') ||
        item.name.startsWith('user_management.') ||
        item.name.startsWith('regionals.') ||
        item.name.startsWith('terminals.') ||
        item.name.startsWith('vehicles.') ||
        item.name.startsWith('inventory_bans.') ||
        item.name.startsWith('tire_visual_check.') ||
        item.name.startsWith('warehouses.') ||
        item.name.startsWith('warehouse_storage_zones.') ||
        item.name.startsWith('warehouse_putaway.') ||
        item.name.startsWith('mutasi.') ||
        item.name.startsWith('berita_acara.') ||
        item.name.startsWith('rotasi.') ||
        item.name.startsWith('vulkanisir.') ||
        item.name.startsWith('alih_supply.'),
    )) {
      await prisma.rolePermission.upsert({
        where: {
          role_id_permission_id: {
            role_id: adminRole.id,
            permission_id: permission.id,
          },
        },
        update: {},
        create: {
          role_id: adminRole.id,
          permission_id: permission.id,
        },
      });
    }

    console.log('  Role permissions seeded.');
  }
}

export async function seedRoles(prisma: PrismaClient): Promise<void> {
  await new RoleSeeder().run(prisma);
}
