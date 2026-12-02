/*
  Warnings:

  - You are about to drop the column `axle_code` on the `vehicles` table. All the data in the column will be lost.
  - Added the required column `axle_id` to the `vehicles` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `company_id` on the `vehicles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "ownership_type" AS ENUM ('Own', 'Vendor');

-- CreateEnum
CREATE TYPE "tire_position_type" AS ENUM ('Primary', 'Spare', 'Reserve');

-- AlterTable
ALTER TABLE "vehicles" DROP COLUMN "axle_code",
ADD COLUMN     "axle_id" INTEGER NOT NULL,
ADD COLUMN     "axle_unverified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "company_unverified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "current_plate_number" TEXT,
ADD COLUMN     "supply_transfer_date" TIMESTAMP(3),
DROP COLUMN "company_id",
ADD COLUMN     "company_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "companies" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownership_type" "ownership_type" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "axles" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "vehicle_type" TEXT,
    "capacity_kl" DECIMAL(10,2),
    "axle_count" INTEGER NOT NULL,
    "spare_count" INTEGER NOT NULL DEFAULT 1,
    "axle_types" JSONB NOT NULL,
    "axle_format" TEXT NOT NULL,
    "tire_count" INTEGER NOT NULL,
    "tire_positions" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "axles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_documents" (
    "id" SERIAL NOT NULL,
    "vehicle_id" INTEGER NOT NULL,
    "brand" TEXT,
    "year" TEXT,
    "vehicle_type" TEXT,
    "tank_manufacture_year" TEXT,
    "chassis_number" TEXT,
    "engine_number" TEXT,
    "fuel_type" TEXT,
    "hazmat_permit_number" TEXT,
    "pressure_vessel_certificate" TEXT,
    "psv_certificate" TEXT,
    "stnk_expires_at" TIMESTAMP(3),
    "tank_keur_expires_at" TIMESTAMP(3),
    "head_keur_expires_at" TIMESTAMP(3),
    "tank_disnaker_expires_at" TIMESTAMP(3),
    "tank_expires_at" TIMESTAMP(3),
    "tank_coi_expires_at" TIMESTAMP(3),
    "hazmat_expires_at" TIMESTAMP(3),
    "migas_expires_at" TIMESTAMP(3),
    "psv_expires_at" TIMESTAMP(3),
    "psv_coi_expires_at" TIMESTAMP(3),
    "head_truck_expires_at" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicle_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "warehouses" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "regional_id" INTEGER NOT NULL,
    "terminal_id" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "warehouses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "di_checklist_items" (
    "id" SERIAL NOT NULL,
    "item_code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "group_type" TEXT,
    "is_critical" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "di_checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tire_sizes" (
    "id" SERIAL NOT NULL,
    "size_code" TEXT NOT NULL,
    "dimension" TEXT NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tire_sizes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tire_checklist_items" (
    "id" SERIAL NOT NULL,
    "item_code" TEXT NOT NULL,
    "axle_position" INTEGER NOT NULL,
    "tire_position" TEXT NOT NULL,
    "component" TEXT NOT NULL,
    "description" TEXT,
    "is_critical" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tire_checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "companies_code_key" ON "companies"("code");

-- CreateIndex
CREATE UNIQUE INDEX "axles_code_key" ON "axles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_documents_vehicle_id_key" ON "vehicle_documents"("vehicle_id");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_code_key" ON "warehouses"("code");

-- CreateIndex
CREATE UNIQUE INDEX "di_checklist_items_item_code_key" ON "di_checklist_items"("item_code");

-- CreateIndex
CREATE UNIQUE INDEX "tire_sizes_size_code_key" ON "tire_sizes"("size_code");

-- CreateIndex
CREATE UNIQUE INDEX "tire_sizes_dimension_key" ON "tire_sizes"("dimension");

-- CreateIndex
CREATE UNIQUE INDEX "tire_checklist_items_item_code_key" ON "tire_checklist_items"("item_code");

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_axle_id_fkey" FOREIGN KEY ("axle_id") REFERENCES "axles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_documents" ADD CONSTRAINT "vehicle_documents_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_regional_id_fkey" FOREIGN KEY ("regional_id") REFERENCES "regionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "warehouses" ADD CONSTRAINT "warehouses_terminal_id_fkey" FOREIGN KEY ("terminal_id") REFERENCES "terminals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "regionals_regional_key" RENAME TO "regionals_code_key";
