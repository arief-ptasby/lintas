-- CreateTable
CREATE TABLE "tire_visual_checks" (
    "id" SERIAL NOT NULL,
    "log_id" TEXT NOT NULL,
    "vehicle_id" INTEGER NOT NULL,
    "fleet_code" TEXT NOT NULL,
    "plate_number" TEXT NOT NULL,
    "company_name" TEXT,
    "regional_id" INTEGER,
    "terminal_id" INTEGER,
    "axle_code" TEXT,
    "odometer" INTEGER NOT NULL,
    "inspector_name" TEXT NOT NULL,
    "inspector_email" TEXT NOT NULL,
    "inspected_at" TIMESTAMP(3) NOT NULL,
    "detail_per_position" JSONB NOT NULL,
    "general_notes" TEXT,
    "photos_umum" JSONB NOT NULL DEFAULT '[]',
    "status_akhir" TEXT NOT NULL,
    "status_approval" TEXT NOT NULL,
    "approver_name" TEXT,
    "approver_email" TEXT,
    "approved_at" TIMESTAMP(3),
    "approval_notes" TEXT,
    "cancelled_by" TEXT,
    "cancelled_email" TEXT,
    "cancelled_at" TIMESTAMP(3),
    "cancel_reason" TEXT,
    "total_tires_checked" INTEGER NOT NULL DEFAULT 0,
    "total_critical_kurang" INTEGER NOT NULL DEFAULT 0,
    "total_non_critical_kurang" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tire_visual_checks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tire_visual_checks_log_id_key" ON "tire_visual_checks"("log_id");

-- CreateIndex
CREATE INDEX "tire_visual_checks_status_approval_inspected_at_idx" ON "tire_visual_checks"("status_approval", "inspected_at");

-- CreateIndex
CREATE INDEX "tire_visual_checks_regional_id_terminal_id_idx" ON "tire_visual_checks"("regional_id", "terminal_id");

-- CreateIndex
CREATE INDEX "tire_visual_checks_vehicle_id_inspected_at_idx" ON "tire_visual_checks"("vehicle_id", "inspected_at");

-- CreateIndex
CREATE INDEX "tire_visual_checks_fleet_code_idx" ON "tire_visual_checks"("fleet_code");

-- AddForeignKey
ALTER TABLE "tire_visual_checks" ADD CONSTRAINT "tire_visual_checks_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
