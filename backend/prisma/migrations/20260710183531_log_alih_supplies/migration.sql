-- CreateTable
CREATE TABLE "log_alih_supplies" (
    "id" SERIAL NOT NULL,
    "log_id" TEXT NOT NULL,
    "vehicle_id" INTEGER NOT NULL,
    "fleet_code" TEXT NOT NULL,
    "plate_number" TEXT NOT NULL,
    "from_regional_id" INTEGER NOT NULL,
    "from_terminal_id" INTEGER NOT NULL,
    "to_regional_id" INTEGER NOT NULL,
    "to_terminal_id" INTEGER NOT NULL,
    "from_regional_code" TEXT NOT NULL,
    "from_terminal_code" TEXT NOT NULL,
    "to_regional_code" TEXT NOT NULL,
    "to_terminal_code" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "notes" TEXT,
    "status" TEXT NOT NULL,
    "submitter_name" TEXT NOT NULL,
    "submitter_email" TEXT NOT NULL,
    "submitted_at" TIMESTAMP(3) NOT NULL,
    "approver_name" TEXT,
    "approver_email" TEXT,
    "approved_at" TIMESTAMP(3),
    "approval_notes" TEXT,
    "cancelled_by" TEXT,
    "cancelled_email" TEXT,
    "cancelled_at" TIMESTAMP(3),
    "cancel_reason" TEXT,
    "finished_by" TEXT,
    "finished_email" TEXT,
    "finished_at" TIMESTAMP(3),
    "finish_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "log_alih_supplies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "log_alih_supplies_log_id_key" ON "log_alih_supplies"("log_id");

-- CreateIndex
CREATE INDEX "log_alih_supplies_status_submitted_at_idx" ON "log_alih_supplies"("status", "submitted_at");

-- CreateIndex
CREATE INDEX "log_alih_supplies_from_regional_id_from_terminal_id_idx" ON "log_alih_supplies"("from_regional_id", "from_terminal_id");

-- CreateIndex
CREATE INDEX "log_alih_supplies_vehicle_id_submitted_at_idx" ON "log_alih_supplies"("vehicle_id", "submitted_at");

-- CreateIndex
CREATE INDEX "log_alih_supplies_fleet_code_idx" ON "log_alih_supplies"("fleet_code");

-- AddForeignKey
ALTER TABLE "log_alih_supplies" ADD CONSTRAINT "log_alih_supplies_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_alih_supplies" ADD CONSTRAINT "log_alih_supplies_from_regional_id_fkey" FOREIGN KEY ("from_regional_id") REFERENCES "regionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_alih_supplies" ADD CONSTRAINT "log_alih_supplies_from_terminal_id_fkey" FOREIGN KEY ("from_terminal_id") REFERENCES "terminals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_alih_supplies" ADD CONSTRAINT "log_alih_supplies_to_regional_id_fkey" FOREIGN KEY ("to_regional_id") REFERENCES "regionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_alih_supplies" ADD CONSTRAINT "log_alih_supplies_to_terminal_id_fkey" FOREIGN KEY ("to_terminal_id") REFERENCES "terminals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
