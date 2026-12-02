import { Module } from '@nestjs/common';
import { RouterModule } from '@nestjs/core';
import { SettingsModule } from './modules/settings/settings.module';
import { settings } from './modules/settings/settings-routing';
import { UserManagementModule } from './modules/user-management/user-management.module';
import { user_management } from './modules/user-management/user-management-routing';
import { VehicleDocumentsModule } from './modules/vehicle-documents/vehicle-documents.module';
import { vehicle_documents } from './modules/vehicle-documents/vehicle-documents-routing';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { vehicles } from './modules/vehicles/vehicles-routing';
import { InventoryBansModule } from './modules/inventory-bans/inventory-bans.module';
import { inventory_bans } from './modules/inventory-bans/inventory-bans-routing';
import { TireVisualCheckModule } from './modules/tire-visual-check/tire-visual-check.module';
import { tire_visual_check } from './modules/tire-visual-check/tire-visual-check-routing';
import { MutasiModule } from './modules/mutasi/mutasi.module';
import { mutasi } from './modules/mutasi/mutasi-routing';
import { WarehousePutawayModule } from './modules/warehouse-putaway/warehouse-putaway.module';
import { warehouse_putaway } from './modules/warehouse-putaway/warehouse-putaway-routing';
import { BeritaAcaraModule } from './modules/berita-acara/berita-acara.module';
import { berita_acara } from './modules/berita-acara/berita-acara-routing';
import { RotasiModule } from './modules/rotasi/rotasi.module';
import { rotasi } from './modules/rotasi/rotasi-routing';
import { VulkanisirModule } from './modules/vulkanisir/vulkanisir.module';
import { vulkanisir } from './modules/vulkanisir/vulkanisir-routing';
import { AlihSupplyModule } from './modules/alih-supply/alih-supply.module';
import { alih_supply } from './modules/alih-supply/alih-supply-routing';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { dashboard } from './modules/dashboard/dashboard-routing';

const ROUTES = [
  ...user_management,
  ...settings,
  ...vehicles,
  ...vehicle_documents,
  ...inventory_bans,
  ...tire_visual_check,
  ...mutasi,
  ...warehouse_putaway,
  ...berita_acara,
  ...rotasi,
  ...vulkanisir,
  ...alih_supply,
  ...dashboard,
];

@Module({
  imports: [
    RouterModule.register(ROUTES),
    UserManagementModule,
    SettingsModule,
    VehiclesModule,
    VehicleDocumentsModule,
    InventoryBansModule,
    TireVisualCheckModule,
    MutasiModule,
    WarehousePutawayModule,
    BeritaAcaraModule,
    RotasiModule,
    VulkanisirModule,
    AlihSupplyModule,
    DashboardModule,
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
