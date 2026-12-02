export const queryKeys = {
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => [...queryKeys.dashboard.all, 'summary'] as const,
  },
  roles: {
    all: ['roles'] as const,
    list: () => [...queryKeys.roles.all, 'list'] as const,
    detail: (id: number) => [...queryKeys.roles.all, 'detail', id] as const,
  },
  permissions: {
    all: ['permissions'] as const,
    tree: () => [...queryKeys.permissions.all, 'tree'] as const,
  },
  users: {
    all: ['users'] as const,
    detail: (id: number) => [...queryKeys.users.all, 'detail', id] as const,
  },
  regionals: {
    all: ['regionals'] as const,
    detail: (id: number) => [...queryKeys.regionals.all, 'detail', id] as const,
  },
  terminals: {
    all: ['terminals'] as const,
    detail: (id: number) => [...queryKeys.terminals.all, 'detail', id] as const,
    list: (regionalId?: number) =>
      [...queryKeys.terminals.all, 'list', regionalId ?? 'all'] as const,
  },
  vehicles: {
    all: ['vehicles'] as const,
    detail: (id: number) => [...queryKeys.vehicles.all, 'detail', id] as const,
    tireOverview: (id: number, page = 1, perPage = 20) =>
      [...queryKeys.vehicles.all, 'tire-overview', id, page, perPage] as const,
  },
  companies: {
    all: ['companies'] as const,
    detail: (id: number) => [...queryKeys.companies.all, 'detail', id] as const,
  },
  axles: {
    all: ['axles'] as const,
    detail: (id: number) => [...queryKeys.axles.all, 'detail', id] as const,
  },
  warehouses: {
    all: ['warehouses'] as const,
    detail: (id: number) => [...queryKeys.warehouses.all, 'detail', id] as const,
  },
  vehicleDocuments: {
    all: ['vehicle-documents'] as const,
    detail: (id: number) => [...queryKeys.vehicleDocuments.all, 'detail', id] as const,
    availableVehicles: [...['vehicle-documents'], 'available-vehicles'] as const,
  },
  diChecklistCategories: {
    all: ['di-checklist-categories'] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.diChecklistCategories.all, 'list', filters] as const,
  },
  diChecklistItems: {
    all: ['di-checklist-items'] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.diChecklistItems.all, 'list', filters] as const,
    grouped: () => [...queryKeys.diChecklistItems.all, 'grouped'] as const,
    criticalIds: () => [...queryKeys.diChecklistItems.all, 'critical-ids'] as const,
  },
  tireSizes: {
    all: ['tire-sizes'] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.tireSizes.all, 'list', filters] as const,
  },
  tireChecklistItems: {
    all: ['tire-checklist-items'] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.tireChecklistItems.all, 'list', filters] as const,
    grouped: () => [...queryKeys.tireChecklistItems.all, 'grouped'] as const,
  },
  inventoryBans: {
    all: ['inventory-bans'] as const,
    list: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.inventoryBans.all, 'list', filters] as const,
    byWarehouse: (warehouseId: number, filters: Record<string, unknown> = {}) =>
      [...queryKeys.inventoryBans.all, 'by-warehouse', warehouseId, filters] as const,
    detail: (id: number) => [...queryKeys.inventoryBans.all, 'detail', id] as const,
  },
  tireVisualChecks: {
    all: ['tire-visual-checks'] as const,
    detail: (id: number) => [...queryKeys.tireVisualChecks.all, 'detail', id] as const,
    eligibleVehicles: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.tireVisualChecks.all, 'eligible-vehicles', filters] as const,
    loadVehicle: (id: number) => [...queryKeys.tireVisualChecks.all, 'load-vehicle', id] as const,
  },
  beritaAcaras: {
    all: ['berita-acaras'] as const,
    detail: (id: number) => [...queryKeys.beritaAcaras.all, 'detail', id] as const,
  },
  mutasi: {
    all: ['mutasi'] as const,
    workspace: (id: number) => [...queryKeys.mutasi.all, 'workspace', id] as const,
    printLog: (id: number) => [...queryKeys.mutasi.all, 'print-log', id] as const,
  },
  rotasis: {
    all: ['rotasis'] as const,
    detail: (id: number) => [...queryKeys.rotasis.all, 'detail', id] as const,
    eligibleVehicles: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.rotasis.all, 'eligible-vehicles', filters] as const,
    loadVehicle: (id: number) => [...queryKeys.rotasis.all, 'load-vehicle', id] as const,
  },
  vulkanisirs: {
    all: ['vulkanisirs'] as const,
    detail: (id: number) => [...queryKeys.vulkanisirs.all, 'detail', id] as const,
    eligibleBans: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.vulkanisirs.all, 'eligible-bans', filters] as const,
  },
  alihSupplies: {
    all: ['alih-supplies'] as const,
    detail: (id: number) => [...queryKeys.alihSupplies.all, 'detail', id] as const,
    eligibleVehicles: (filters: Record<string, unknown> = {}) =>
      [...queryKeys.alihSupplies.all, 'eligible-vehicles', filters] as const,
  },
};
