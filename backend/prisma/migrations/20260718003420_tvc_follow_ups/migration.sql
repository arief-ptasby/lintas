-- AlterTable
ALTER TABLE "tire_visual_checks" ADD COLUMN "follow_up_status" TEXT,
ADD COLUMN "follow_up_open_count" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tire_transaction_logs" ADD COLUMN "tvc_id" INTEGER,
ADD COLUMN "tvc_follow_up_id" INTEGER;

-- CreateTable
CREATE TABLE "tvc_follow_ups" (
    "id" SERIAL NOT NULL,
    "tire_visual_check_id" INTEGER NOT NULL,
    "tire_position" TEXT NOT NULL,
    "inventory_ban_id" INTEGER NOT NULL,
    "serial_number" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "triggering_components" JSONB NOT NULL,
    "recommended_action" TEXT NOT NULL,
    "allowed_actions" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "action_type" TEXT,
    "action_notes" TEXT,
    "monitor_until" TIMESTAMP(3),
    "executed_by_name" TEXT,
    "executed_by_email" TEXT,
    "executed_at" TIMESTAMP(3),
    "tire_transaction_log_id" INTEGER,
    "vulkanisir_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tvc_follow_ups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tire_visual_checks_follow_up_status_idx" ON "tire_visual_checks"("follow_up_status");

-- CreateIndex
CREATE INDEX "tire_transaction_logs_tvc_id_idx" ON "tire_transaction_logs"("tvc_id");

-- CreateIndex
CREATE INDEX "tire_transaction_logs_tvc_follow_up_id_idx" ON "tire_transaction_logs"("tvc_follow_up_id");

-- CreateIndex
CREATE INDEX "tvc_follow_ups_status_tire_visual_check_id_idx" ON "tvc_follow_ups"("status", "tire_visual_check_id");

-- CreateIndex
CREATE INDEX "tvc_follow_ups_inventory_ban_id_idx" ON "tvc_follow_ups"("inventory_ban_id");

-- CreateIndex
CREATE UNIQUE INDEX "tvc_follow_ups_tire_visual_check_id_tire_position_key" ON "tvc_follow_ups"("tire_visual_check_id", "tire_position");

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_tvc_id_fkey" FOREIGN KEY ("tvc_id") REFERENCES "tire_visual_checks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tire_transaction_logs" ADD CONSTRAINT "tire_transaction_logs_tvc_follow_up_id_fkey" FOREIGN KEY ("tvc_follow_up_id") REFERENCES "tvc_follow_ups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tvc_follow_ups" ADD CONSTRAINT "tvc_follow_ups_tire_visual_check_id_fkey" FOREIGN KEY ("tire_visual_check_id") REFERENCES "tire_visual_checks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tvc_follow_ups" ADD CONSTRAINT "tvc_follow_ups_inventory_ban_id_fkey" FOREIGN KEY ("inventory_ban_id") REFERENCES "inventory_bans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tvc_follow_ups" ADD CONSTRAINT "tvc_follow_ups_vulkanisir_id_fkey" FOREIGN KEY ("vulkanisir_id") REFERENCES "log_vulkanisirs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
