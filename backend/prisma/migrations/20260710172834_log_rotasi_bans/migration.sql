-- AlterTable
ALTER TABLE "tire_transaction_logs" ADD COLUMN     "rotasi_id" INTEGER,
ADD COLUMN     "source_tire_position" TEXT,
ADD COLUMN     "source_vehicle_id" INTEGER;

-- CreateTable
CREATE TABLE "log_rotasi_bans" (
    "id" SERIAL NOT NULL,
    "log_id" TEXT NOT NULL,
    "source_vehicle_id" INTEGER NOT NULL,
    "target_vehicle_id" INTEGER NOT NULL,
    "source_fleet_code" TEXT NOT NULL,
    "target_fleet_code" TEXT NOT NULL,
    "source_position" TEXT NOT NULL,
    "target_position" TEXT NOT NULL,
    "source_serial_number" TEXT NOT NULL,
    "target_serial_number" TEXT,
    "notes" TEXT,
    "status_approval" TEXT NOT NULL,
    "submitter_name" TEXT NOT NULL,
    "submitter_email" TEXT NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL,
    "regional_id" INTEGER,
    "terminal_id" INTEGER,
    "approver_name" TEXT,
    "approver_email" TEXT,
    "approved_at" TIMESTAMP(3),
    "approval_notes" TEXT,
    "cancelled_by" TEXT,
    "cancelled_email" TEXT,
    "cancelled_at" TIMESTAMP(3),
    "cancel_reason" TEXT,
    "photos_before" JSONB NOT NULL DEFAULT '[]',
    "photos_after" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "log_rotasi_bans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "log_rotasi_bans_log_id_key" ON "log_rotasi_bans"("log_id");

-- CreateIndex
CREATE INDEX "log_rotasi_bans_status_approval_submitted_at_idx" ON "log_rotasi_bans"("status_approval", "submitted_at");

-- CreateIndex
CREATE INDEX "log_rotasi_bans_regional_id_terminal_id_idx" ON "log_rotasi_bans"("regional_id", "terminal_id");

-- CreateIndex
CREATE INDEX "log_rotasi_bans_source_vehicle_id_submitted_at_idx" ON "log_rotasi_bans"("source_vehicle_id", "submitted_at");

-- CreateIndex
CREATE INDEX "log_rotasi_bans_target_vehicle_id_submitted_at_idx" ON "log_rotasi_bans"("target_vehicle_id", "submitted_at");

-- CreateIndex
CREATE INDEX "tire_transaction_logs_rotasi_id_idx" ON "tire_transaction_logs"("rotasi_id");

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_source_vehicle_id_fkey" FOREIGN KEY ("source_vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_rotasi_id_fkey" FOREIGN KEY ("rotasi_id") REFERENCES "log_rotasi_bans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_rotasi_bans" ADD CONSTRAINT "log_rotasi_bans_source_vehicle_id_fkey" FOREIGN KEY ("source_vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_rotasi_bans" ADD CONSTRAINT "log_rotasi_bans_target_vehicle_id_fkey" FOREIGN KEY ("target_vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
