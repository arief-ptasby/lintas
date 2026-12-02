export const API_PREFIX = '/api/v1';

export const API_PATHS = {
  USER_MANAGEMENT: {
    USERS: `${API_PREFIX}/user-management/users`,
    ROLES: `${API_PREFIX}/user-management/roles`,
    PERMISSIONS: `${API_PREFIX}/user-management/permissions`,
  },
  SETTINGS: {
    REGIONALS: `${API_PREFIX}/settings/regionals`,
    TERMINALS: `${API_PREFIX}/settings/terminals`,
    COMPANIES: `${API_PREFIX}/settings/companies`,
    AXLES: `${API_PREFIX}/settings/axles`,
    WAREHOUSES: `${API_PREFIX}/settings/warehouses`,
    WAREHOUSE_STORAGE_ZONES: `${API_PREFIX}/settings/warehouse-storage-zones`,
    DI_CHECKLIST_CATEGORIES: `${API_PREFIX}/settings/di-checklist-categories`,
    DI_CHECKLIST_ITEMS: `${API_PREFIX}/settings/di-checklist-items`,
    TIRE_SIZES: `${API_PREFIX}/settings/tire-sizes`,
    TIRE_CHECKLIST_ITEMS: `${API_PREFIX}/settings/tire-checklist-items`,
  },
  VEHICLES: `${API_PREFIX}/vehicles`,
  VEHICLE_DOCUMENTS: `${API_PREFIX}/vehicle-documents`,
  INVENTORY_BANS: `${API_PREFIX}/inventory-bans`,
  TIRE_VISUAL_CHECK: `${API_PREFIX}/tire-visual-check`,
  MUTASI: `${API_PREFIX}/mutasi`,
  WAREHOUSE_PUTAWAY: `${API_PREFIX}/warehouse-putaway`,
  BERITA_ACARA: `${API_PREFIX}/berita-acara`,
  ROTASI: `${API_PREFIX}/rotasi`,
  VULKANISIR: `${API_PREFIX}/vulkanisir`,
  ALIH_SUPPLY: `${API_PREFIX}/alih-supply`,
  DASHBOARD: `${API_PREFIX}/dashboard`,
} as const;
