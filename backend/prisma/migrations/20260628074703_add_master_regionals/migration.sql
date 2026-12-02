-- CreateTable
CREATE TABLE "master_regionals" (
    "id" SERIAL NOT NULL,
    "regional" TEXT NOT NULL,
    "nama_mor" TEXT NOT NULL,
    "terminals" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "master_regionals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "master_regionals_regional_key" ON "master_regionals"("regional");
