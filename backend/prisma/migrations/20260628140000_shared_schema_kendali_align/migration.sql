-- RBAC: roles
ALTER TABLE "roles" ADD COLUMN "display_name" TEXT;
ALTER TABLE "roles" ADD COLUMN "is_system" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "roles" ADD COLUMN "is_super" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "roles" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true;

UPDATE "roles" SET "display_name" = 'Super Admin', "is_system" = true, "is_super" = true WHERE "name" = 'super_admin';
UPDATE "roles" SET "display_name" = 'Administrator', "is_system" = true WHERE "name" = 'admin';
UPDATE "roles" SET "display_name" = 'Standard User', "is_system" = true WHERE "name" = 'user';

-- RBAC: permissions
ALTER TABLE "permissions" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true;

-- Regionals: rename columns
ALTER TABLE "regionals" RENAME COLUMN "regional" TO "code";
ALTER TABLE "regionals" RENAME COLUMN "nama_mor" TO "name";
ALTER TABLE "regionals" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true;

-- Terminals table
CREATE TABLE "terminals" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "regional_id" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "terminals_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "terminals_code_key" ON "terminals"("code");

INSERT INTO "terminals" ("code", "name", "regional_id", "is_active", "created_at", "updated_at")
SELECT
    UPPER(REGEXP_REPLACE(TRIM(t.terminal_name), '\s+', ' ', 'g')) AS code,
    TRIM(t.terminal_name) AS name,
    r.id AS regional_id,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "regionals" r
CROSS JOIN LATERAL unnest(r.terminals) AS t(terminal_name)
ON CONFLICT DO NOTHING;

ALTER TABLE "regionals" DROP COLUMN "terminals";

-- Vehicle status enum + vehicles table
CREATE TYPE "vehicle_status" AS ENUM ('ACTIVE', 'INACTIVE');

CREATE TABLE "vehicles" (
    "id" SERIAL NOT NULL,
    "fleet_code" TEXT NOT NULL,
    "plate_number" TEXT NOT NULL,
    "regional_id" INTEGER NOT NULL,
    "terminal_id" INTEGER NOT NULL,
    "company_id" TEXT NOT NULL,
    "ownership" TEXT NOT NULL,
    "mt_status" TEXT NOT NULL,
    "odometer" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "axle_code" TEXT NOT NULL,
    "capacity" TEXT NOT NULL,
    "status" "vehicle_status" NOT NULL DEFAULT 'ACTIVE',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "vehicles_fleet_code_key" ON "vehicles"("fleet_code");

-- Users: migrate to FK columns
ALTER TABLE "users" ADD COLUMN "position" TEXT;
ALTER TABLE "users" ADD COLUMN "regional_id" INTEGER;
ALTER TABLE "users" ADD COLUMN "terminal_id" INTEGER;

UPDATE "users" SET "phone" = "cp" WHERE "phone" IS NULL AND "cp" IS NOT NULL;
UPDATE "users" SET "position" = "jabatan" WHERE "jabatan" IS NOT NULL;

UPDATE "users" u
SET "regional_id" = r.id
FROM "regionals" r
WHERE u."regional" IS NOT NULL
  AND UPPER(REGEXP_REPLACE(TRIM(u."regional"), '\s+', ' ', 'g')) = UPPER(REGEXP_REPLACE(TRIM(r."code"), '\s+', ' ', 'g'));

UPDATE "users" u
SET "terminal_id" = t.id
FROM "terminals" t
WHERE u."terminal" IS NOT NULL
  AND UPPER(REGEXP_REPLACE(TRIM(u."terminal"), '\s+', ' ', 'g')) = UPPER(REGEXP_REPLACE(TRIM(t."code"), '\s+', ' ', 'g'));

ALTER TABLE "users" DROP COLUMN "regional";
ALTER TABLE "users" DROP COLUMN "terminal";
ALTER TABLE "users" DROP COLUMN "jabatan";
ALTER TABLE "users" DROP COLUMN "cp";

-- Foreign keys
ALTER TABLE "terminals" ADD CONSTRAINT "terminals_regional_id_fkey" FOREIGN KEY ("regional_id") REFERENCES "regionals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "users" ADD CONSTRAINT "users_regional_id_fkey" FOREIGN KEY ("regional_id") REFERENCES "regionals"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "users" ADD CONSTRAINT "users_terminal_id_fkey" FOREIGN KEY ("terminal_id") REFERENCES "terminals"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_regional_id_fkey" FOREIGN KEY ("regional_id") REFERENCES "regionals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_terminal_id_fkey" FOREIGN KEY ("terminal_id") REFERENCES "terminals"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
