export interface PermissionNode {
  name: string;
  slug: string;
  children?: PermissionNode[];
}

export const PERMISSION_TREE: PermissionNode[] = [
  {
    name: 'Dashboard',
    slug: 'dashboard',
    children: [{ name: 'Read', slug: 'dashboard.read' }],
  },
  {
    name: 'User Management',
    slug: 'user_management',
    children: [
      {
        name: 'Users',
        slug: 'user_management.users',
        children: [
          { name: 'Read', slug: 'user_management.users.read' },
          { name: 'Create', slug: 'user_management.users.create' },
          { name: 'Update', slug: 'user_management.users.update' },
          { name: 'Delete', slug: 'user_management.users.delete' },
        ],
      },
      {
        name: 'Roles',
        slug: 'user_management.roles',
        children: [
          { name: 'Read', slug: 'user_management.roles.read' },
          { name: 'Create', slug: 'user_management.roles.create' },
          { name: 'Update', slug: 'user_management.roles.update' },
          { name: 'Delete', slug: 'user_management.roles.delete' },
        ],
      },
      {
        name: 'Permissions',
        slug: 'user_management.permissions',
        children: [
          { name: 'Read', slug: 'user_management.permissions.read' },
          { name: 'Create', slug: 'user_management.permissions.create' },
          { name: 'Update', slug: 'user_management.permissions.update' },
          { name: 'Delete', slug: 'user_management.permissions.delete' },
        ],
      },
    ],
  },
  {
    name: 'Regionals',
    slug: 'regionals',
    children: [
      { name: 'Read', slug: 'regionals.read' },
      { name: 'Create', slug: 'regionals.create' },
      { name: 'Update', slug: 'regionals.update' },
      { name: 'Delete', slug: 'regionals.delete' },
    ],
  },
  {
    name: 'Terminals',
    slug: 'terminals',
    children: [
      { name: 'Read', slug: 'terminals.read' },
      { name: 'Create', slug: 'terminals.create' },
      { name: 'Update', slug: 'terminals.update' },
      { name: 'Delete', slug: 'terminals.delete' },
    ],
  },
  {
    name: 'Companies',
    slug: 'companies',
    children: [
      { name: 'Read', slug: 'companies.read' },
      { name: 'Create', slug: 'companies.create' },
      { name: 'Update', slug: 'companies.update' },
      { name: 'Delete', slug: 'companies.delete' },
    ],
  },
  {
    name: 'Axles',
    slug: 'axles',
    children: [
      { name: 'Read', slug: 'axles.read' },
      { name: 'Create', slug: 'axles.create' },
      { name: 'Update', slug: 'axles.update' },
      { name: 'Delete', slug: 'axles.delete' },
    ],
  },
  {
    name: 'Vehicles',
    slug: 'vehicles',
    children: [
      { name: 'Read', slug: 'vehicles.read' },
      { name: 'Create', slug: 'vehicles.create' },
      { name: 'Update', slug: 'vehicles.update' },
      { name: 'Delete', slug: 'vehicles.delete' },
    ],
  },
  {
    name: 'Vehicle Documents',
    slug: 'vehicle_documents',
    children: [
      { name: 'Read', slug: 'vehicle_documents.read' },
      { name: 'Create', slug: 'vehicle_documents.create' },
      { name: 'Update', slug: 'vehicle_documents.update' },
      { name: 'Delete', slug: 'vehicle_documents.delete' },
    ],
  },
  {
    name: 'Warehouses',
    slug: 'warehouses',
    children: [
      { name: 'Read', slug: 'warehouses.read' },
      { name: 'Create', slug: 'warehouses.create' },
      { name: 'Update', slug: 'warehouses.update' },
      { name: 'Delete', slug: 'warehouses.delete' },
    ],
  },
  {
    name: 'Warehouse Storage Zones',
    slug: 'warehouse_storage_zones',
    children: [
      { name: 'Read', slug: 'warehouse_storage_zones.read' },
      { name: 'Create', slug: 'warehouse_storage_zones.create' },
      { name: 'Update', slug: 'warehouse_storage_zones.update' },
      { name: 'Delete', slug: 'warehouse_storage_zones.delete' },
    ],
  },
  {
    name: 'Warehouse Putaway',
    slug: 'warehouse_putaway',
    children: [
      { name: 'Read', slug: 'warehouse_putaway.read' },
      { name: 'Create', slug: 'warehouse_putaway.create' },
    ],
  },
  {
    name: 'DI Checklist Categories',
    slug: 'di_checklist_categories',
    children: [
      { name: 'Read', slug: 'di_checklist_categories.read' },
      { name: 'Create', slug: 'di_checklist_categories.create' },
      { name: 'Update', slug: 'di_checklist_categories.update' },
      { name: 'Delete', slug: 'di_checklist_categories.delete' },
    ],
  },
  {
    name: 'DI Checklist Items',
    slug: 'di_checklist_items',
    children: [
      { name: 'Read', slug: 'di_checklist_items.read' },
      { name: 'Create', slug: 'di_checklist_items.create' },
      { name: 'Update', slug: 'di_checklist_items.update' },
      { name: 'Delete', slug: 'di_checklist_items.delete' },
    ],
  },
  {
    name: 'Tire Sizes',
    slug: 'tire_sizes',
    children: [
      { name: 'Read', slug: 'tire_sizes.read' },
      { name: 'Create', slug: 'tire_sizes.create' },
      { name: 'Update', slug: 'tire_sizes.update' },
      { name: 'Delete', slug: 'tire_sizes.delete' },
    ],
  },
  {
    name: 'Tire Checklist Items',
    slug: 'tire_checklist_items',
    children: [
      { name: 'Read', slug: 'tire_checklist_items.read' },
      { name: 'Create', slug: 'tire_checklist_items.create' },
      { name: 'Update', slug: 'tire_checklist_items.update' },
      { name: 'Delete', slug: 'tire_checklist_items.delete' },
    ],
  },
  {
    name: 'Inventory Bans',
    slug: 'inventory_bans',
    children: [
      { name: 'Read', slug: 'inventory_bans.read' },
      { name: 'Create', slug: 'inventory_bans.create' },
      { name: 'Update', slug: 'inventory_bans.update' },
      { name: 'Delete', slug: 'inventory_bans.delete' },
    ],
  },
  {
    name: 'Tire Visual Check',
    slug: 'tire_visual_check',
    children: [
      { name: 'Read', slug: 'tire_visual_check.read' },
      { name: 'Create', slug: 'tire_visual_check.create' },
      { name: 'Update', slug: 'tire_visual_check.update' },
      { name: 'Approve', slug: 'tire_visual_check.approve' },
      { name: 'Cancel', slug: 'tire_visual_check.cancel' },
      { name: 'Follow-up Read', slug: 'tire_visual_check.follow_up.read' },
      { name: 'Follow-up Execute', slug: 'tire_visual_check.follow_up.execute' },
    ],
  },
  {
    name: 'Mutasi (Lepas Pasang Ban)',
    slug: 'mutasi',
    children: [
      { name: 'Read', slug: 'mutasi.read' },
      { name: 'Mount', slug: 'mutasi.mount' },
      { name: 'Unmount', slug: 'mutasi.unmount' },
    ],
  },
  {
    name: 'Berita Acara',
    slug: 'berita_acara',
    children: [
      { name: 'Read', slug: 'berita_acara.read' },
      { name: 'Generate', slug: 'berita_acara.generate' },
    ],
  },
  {
    name: 'Rotasi Ban',
    slug: 'rotasi',
    children: [
      { name: 'Read', slug: 'rotasi.read' },
      { name: 'Create', slug: 'rotasi.create' },
      { name: 'Update', slug: 'rotasi.update' },
      { name: 'Approve', slug: 'rotasi.approve' },
      { name: 'Cancel', slug: 'rotasi.cancel' },
    ],
  },
  {
    name: 'Vulkanisir',
    slug: 'vulkanisir',
    children: [
      { name: 'Read', slug: 'vulkanisir.read' },
      { name: 'Create', slug: 'vulkanisir.create' },
      { name: 'Update', slug: 'vulkanisir.update' },
      { name: 'Finish', slug: 'vulkanisir.finish' },
      { name: 'Cancel', slug: 'vulkanisir.cancel' },
    ],
  },
  {
    name: 'Alih Supply MT',
    slug: 'alih_supply',
    children: [
      { name: 'Read', slug: 'alih_supply.read' },
      { name: 'Create', slug: 'alih_supply.create' },
      { name: 'Approve', slug: 'alih_supply.approve' },
      { name: 'Cancel', slug: 'alih_supply.cancel' },
      { name: 'Finish', slug: 'alih_supply.finish' },
    ],
  },
];

export const PERMISSIONS = {
  DASHBOARD: {
    READ: 'dashboard.read',
  },
  USER_MANAGEMENT: {
    USERS: {
      READ: 'user_management.users.read',
      CREATE: 'user_management.users.create',
      UPDATE: 'user_management.users.update',
      DELETE: 'user_management.users.delete',
    },
    ROLES: {
      READ: 'user_management.roles.read',
      CREATE: 'user_management.roles.create',
      UPDATE: 'user_management.roles.update',
      DELETE: 'user_management.roles.delete',
    },
    PERMISSIONS: {
      READ: 'user_management.permissions.read',
      CREATE: 'user_management.permissions.create',
      UPDATE: 'user_management.permissions.update',
      DELETE: 'user_management.permissions.delete',
    },
  },
  REGIONALS: {
    READ: 'regionals.read',
    CREATE: 'regionals.create',
    UPDATE: 'regionals.update',
    DELETE: 'regionals.delete',
  },
  TERMINALS: {
    READ: 'terminals.read',
    CREATE: 'terminals.create',
    UPDATE: 'terminals.update',
    DELETE: 'terminals.delete',
  },
  COMPANIES: {
    READ: 'companies.read',
    CREATE: 'companies.create',
    UPDATE: 'companies.update',
    DELETE: 'companies.delete',
  },
  AXLES: {
    READ: 'axles.read',
    CREATE: 'axles.create',
    UPDATE: 'axles.update',
    DELETE: 'axles.delete',
  },
  VEHICLES: {
    READ: 'vehicles.read',
    CREATE: 'vehicles.create',
    UPDATE: 'vehicles.update',
    DELETE: 'vehicles.delete',
  },
  VEHICLE_DOCUMENTS: {
    READ: 'vehicle_documents.read',
    CREATE: 'vehicle_documents.create',
    UPDATE: 'vehicle_documents.update',
    DELETE: 'vehicle_documents.delete',
  },
  WAREHOUSES: {
    READ: 'warehouses.read',
    CREATE: 'warehouses.create',
    UPDATE: 'warehouses.update',
    DELETE: 'warehouses.delete',
  },
  WAREHOUSE_STORAGE_ZONES: {
    READ: 'warehouse_storage_zones.read',
    CREATE: 'warehouse_storage_zones.create',
    UPDATE: 'warehouse_storage_zones.update',
    DELETE: 'warehouse_storage_zones.delete',
  },
  WAREHOUSE_PUTAWAY: {
    READ: 'warehouse_putaway.read',
    CREATE: 'warehouse_putaway.create',
  },
  DI_CHECKLIST_CATEGORIES: {
    READ: 'di_checklist_categories.read',
    CREATE: 'di_checklist_categories.create',
    UPDATE: 'di_checklist_categories.update',
    DELETE: 'di_checklist_categories.delete',
  },
  DI_CHECKLIST_ITEMS: {
    READ: 'di_checklist_items.read',
    CREATE: 'di_checklist_items.create',
    UPDATE: 'di_checklist_items.update',
    DELETE: 'di_checklist_items.delete',
  },
  TIRE_SIZES: {
    READ: 'tire_sizes.read',
    CREATE: 'tire_sizes.create',
    UPDATE: 'tire_sizes.update',
    DELETE: 'tire_sizes.delete',
  },
  TIRE_CHECKLIST_ITEMS: {
    READ: 'tire_checklist_items.read',
    CREATE: 'tire_checklist_items.create',
    UPDATE: 'tire_checklist_items.update',
    DELETE: 'tire_checklist_items.delete',
  },
  INVENTORY_BANS: {
    READ: 'inventory_bans.read',
    CREATE: 'inventory_bans.create',
    UPDATE: 'inventory_bans.update',
    DELETE: 'inventory_bans.delete',
  },
  TIRE_VISUAL_CHECK: {
    READ: 'tire_visual_check.read',
    CREATE: 'tire_visual_check.create',
    UPDATE: 'tire_visual_check.update',
    APPROVE: 'tire_visual_check.approve',
    CANCEL: 'tire_visual_check.cancel',
    FOLLOW_UP_READ: 'tire_visual_check.follow_up.read',
    FOLLOW_UP_EXECUTE: 'tire_visual_check.follow_up.execute',
  },
  MUTASI: {
    READ: 'mutasi.read',
    MOUNT: 'mutasi.mount',
    UNMOUNT: 'mutasi.unmount',
  },
  BERITA_ACARA: {
    READ: 'berita_acara.read',
    GENERATE: 'berita_acara.generate',
  },
  ROTASI: {
    READ: 'rotasi.read',
    CREATE: 'rotasi.create',
    UPDATE: 'rotasi.update',
    APPROVE: 'rotasi.approve',
    CANCEL: 'rotasi.cancel',
  },
  VULKANISIR: {
    READ: 'vulkanisir.read',
    CREATE: 'vulkanisir.create',
    UPDATE: 'vulkanisir.update',
    FINISH: 'vulkanisir.finish',
    CANCEL: 'vulkanisir.cancel',
  },
  ALIH_SUPPLY: {
    READ: 'alih_supply.read',
    CREATE: 'alih_supply.create',
    APPROVE: 'alih_supply.approve',
    CANCEL: 'alih_supply.cancel',
    FINISH: 'alih_supply.finish',
  },
} as const;
