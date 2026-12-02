-- CreateEnum
CREATE TYPE "vulkanisir_status" AS ENUM ('Proses', 'Selesai', 'Dibatalkan');

-- AlterTable
ALTER TABLE "tire_transaction_logs" ADD COLUMN     "vulkanisir_id" INTEGER;

-- CreateTable
CREATE TABLE "log_vulkanisirs" (
    "id" SERIAL NOT NULL,
    "log_id" TEXT NOT NULL,
    "inventory_ban_id" INTEGER NOT NULL,
    "serial_number" TEXT NOT NULL,
    "emboss_before" TEXT NOT NULL,
    "emboss_after" TEXT,
    "odometer_before" INTEGER NOT NULL DEFAULT 0,
    "odometer_after" INTEGER,
    "retread_count_before" INTEGER NOT NULL DEFAULT 0,
    "brand" TEXT NOT NULL,
    "tire_size_label" TEXT NOT NULL,
    "vendor_name" TEXT NOT NULL,
    "sent_at" TIMESTAMP(3) NOT NULL,
    "returned_at" TIMESTAMP(3),
    "status" "vulkanisir_status" NOT NULL DEFAULT 'Proses',
    "inspector_name" TEXT NOT NULL,
    "inspector_email" TEXT NOT NULL,
    "regional_id" INTEGER,
    "terminal_id" INTEGER,
    "notes" TEXT,
    "finished_by" TEXT,
    "cancelled_by" TEXT,
    "cancelled_email" TEXT,
    "cancelled_at" TIMESTAMP(3),
    "cancel_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "log_vulkanisirs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "log_vulkanisirs_log_id_key" ON "log_vulkanisirs"("log_id");

-- CreateIndex
CREATE INDEX "log_vulkanisirs_status_sent_at_idx" ON "log_vulkanisirs"("status", "sent_at");

-- CreateIndex
CREATE INDEX "log_vulkanisirs_regional_id_terminal_id_idx" ON "log_vulkanisirs"("regional_id", "terminal_id");

-- CreateIndex
CREATE INDEX "log_vulkanisirs_inventory_ban_id_sent_at_idx" ON "log_vulkanisirs"("inventory_ban_id", "sent_at");

-- CreateIndex
CREATE INDEX "log_vulkanisirs_serial_number_idx" ON "log_vulkanisirs"("serial_number");

-- CreateIndex
CREATE INDEX "tire_transaction_logs_vulkanisir_id_idx" ON "tire_transaction_logs"("vulkanisir_id");

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_vulkanisir_id_fkey" FOREIGN KEY ("vulkanisir_id") REFERENCES "log_vulkanisirs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_vulkanisirs" ADD CONSTRAINT "log_vulkanisirs_inventory_ban_id_fkey" FOREIGN KEY ("inventory_ban_id") REFERENCES "inventory_bans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
