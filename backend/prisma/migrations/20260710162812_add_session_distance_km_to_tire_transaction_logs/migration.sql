-- AlterTable
ALTER TABLE "tire_transaction_logs" ADD COLUMN     "session_distance_km" INTEGER;

-- CreateIndex
CREATE INDEX "tire_transaction_logs_vehicle_id_transaction_at_idx" ON "tire_transaction_logs"("vehicle_id", "transaction_at");
