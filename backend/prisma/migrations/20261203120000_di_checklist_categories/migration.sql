-- CreateTable
CREATE TABLE "di_checklist_categories" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "di_checklist_categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "di_checklist_categories_code_key" ON "di_checklist_categories"("code");
CREATE UNIQUE INDEX "di_checklist_categories_name_key" ON "di_checklist_categories"("name");

-- Seed categories from distinct legacy category strings
INSERT INTO "di_checklist_categories" ("code", "name", "sort_order", "is_active", "updated_at")
SELECT
    'MDC-' || LPAD(ROW_NUMBER() OVER (ORDER BY category)::text, 3, '0'),
    category,
    ROW_NUMBER() OVER (ORDER BY category),
    true,
    CURRENT_TIMESTAMP
FROM (SELECT DISTINCT category FROM "di_checklist_items") AS distinct_cats;

ALTER TABLE "di_checklist_items" ADD COLUMN "category_id" INTEGER;

UPDATE "di_checklist_items" AS i
SET "category_id" = c.id
FROM "di_checklist_categories" AS c
WHERE c.name = i.category;

ALTER TABLE "di_checklist_items" ALTER COLUMN "category_id" SET NOT NULL;

ALTER TABLE "di_checklist_items" DROP COLUMN "category";

ALTER TABLE "di_checklist_items" ADD CONSTRAINT "di_checklist_items_category_id_fkey"
    FOREIGN KEY ("category_id") REFERENCES "di_checklist_categories"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;