-- CreateEnum
CREATE TYPE "tire_condition" AS ENUM ('Baru', 'Vulkanisir', 'Afkir');

-- CreateEnum
CREATE TYPE "tire_inventory_status" AS ENUM ('Gudang', 'Terpasang', 'Proses Vulka', 'Vulkanisir', 'Afkir');

-- CreateEnum
CREATE TYPE "tire_transaction_type" AS ENUM ('PASANG', 'LEPAS', 'GANTI', 'ROTASI', 'VULKANISIR');

-- CreateTable
CREATE TABLE "inventory_bans" (
    "id" SERIAL NOT NULL,
    "serial_number" TEXT NOT NULL,
    "emboss_number" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "tire_size_id" INTEGER NOT NULL,
    "condition" "tire_condition" NOT NULL,
    "status" "tire_inventory_status" NOT NULL,
    "warehouse_id" INTEGER NOT NULL,
    "vehicle_id" INTEGER,
    "tire_position" TEXT,
    "odometer_km" INTEGER NOT NULL DEFAULT 0,
    "manual_odometer_km" INTEGER NOT NULL DEFAULT 0,
    "retread_count" INTEGER NOT NULL DEFAULT 0,
    "mount_odometer_km" INTEGER,
    "mounted_at" TIMESTAMP(3),
    "actual_rtd_mm" DECIMAL(5,2),
    "actual_psi" INTEGER,
    "last_inspection_at" TIMESTAMP(3),
    "visual_condition" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_bans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tire_transaction_logs" (
    "id" SERIAL NOT NULL,
    "inventory_ban_id" INTEGER NOT NULL,
    "transaction_type" "tire_transaction_type" NOT NULL,
    "vehicle_id" INTEGER,
    "tire_position" TEXT,
    "odometer" INTEGER,
    "transaction_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_name" TEXT,
    "user_email" TEXT,
    "regional_id" INTEGER,
    "terminal_id" INTEGER,
    "notes" TEXT,
    "photos_before" JSONB,
    "photos_after" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tire_transaction_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "inventory_bans_serial_number_key" ON "inventory_bans"("serial_number");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_bans_emboss_number_key" ON "inventory_bans"("emboss_number");

-- CreateIndex
CREATE INDEX "inventory_bans_status_warehouse_id_idx" ON "inventory_bans"("status", "warehouse_id");

-- CreateIndex
CREATE INDEX "inventory_bans_vehicle_id_status_idx" ON "inventory_bans"("vehicle_id", "status");

-- CreateIndex
CREATE INDEX "tire_transaction_logs_inventory_ban_id_transaction_at_idx" ON "tire_transaction_logs"("inventory_ban_id", "transaction_at");

-- AddForeignKey
ALTER TABLE "inventory_bans" ADD CONSTRAINT "inventory_bans_tire_size_id_fkey" FOREIGN KEY ("tire_size_id") REFERENCES "tire_sizes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_bans" ADD CONSTRAINT "inventory_bans_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_bans" ADD CONSTRAINT "inventory_bans_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_inventory_ban_id_fkey" FOREIGN KEY ("inventory_ban_id") REFERENCES "inventory_bans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
