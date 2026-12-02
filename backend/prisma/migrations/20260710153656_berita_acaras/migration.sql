-- CreateTable
CREATE TABLE "berita_acaras" (
    "id" SERIAL NOT NULL,
    "document_number" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "reference_id" TEXT NOT NULL,
    "reference_table" TEXT NOT NULL,
    "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "regional_id" INTEGER,
    "terminal_id" INTEGER,
    "data_snapshot" JSONB NOT NULL,
    "photos" JSONB NOT NULL DEFAULT '[]',
    "created_by_name" TEXT,
    "created_by_email" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "berita_acaras_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "berita_acaras_document_number_key" ON "berita_acaras"("document_number");

-- CreateIndex
CREATE INDEX "berita_acaras_type_issued_at_idx" ON "berita_acaras"("type", "issued_at");

-- CreateIndex
CREATE INDEX "berita_acaras_regional_id_terminal_id_idx" ON "berita_acaras"("regional_id", "terminal_id");

-- CreateIndex
CREATE UNIQUE INDEX "berita_acaras_type_reference_id_key" ON "berita_acaras"("type", "reference_id");
