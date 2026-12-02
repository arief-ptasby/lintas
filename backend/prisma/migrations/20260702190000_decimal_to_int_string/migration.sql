-- AlterTable: vehicles.odometer DECIMAL -> INTEGER
ALTER TABLE "vehicles"
  ALTER COLUMN "odometer" TYPE INTEGER
  USING COALESCE(ROUND("odometer")::INTEGER, 0);

ALTER TABLE "vehicles"
  ALTER COLUMN "odometer" SET DEFAULT 0;

ALTER TABLE "vehicles"
  ALTER COLUMN "odometer" SET NOT NULL;

-- AlterTable: axles.capacity_kl DECIMAL -> TEXT
ALTER TABLE "axles"
  ALTER COLUMN "capacity_kl" TYPE TEXT
  USING CASE WHEN "capacity_kl" IS NULL THEN NULL ELSE TRIM("capacity_kl"::TEXT) END;
