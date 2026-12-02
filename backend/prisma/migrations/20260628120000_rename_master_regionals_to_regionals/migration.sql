-- RenameTable
ALTER TABLE "master_regionals" RENAME TO "regionals";

-- RenameIndex
ALTER INDEX "master_regionals_pkey" RENAME TO "regionals_pkey";
ALTER INDEX "master_regionals_regional_key" RENAME TO "regionals_regional_key";
