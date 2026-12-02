-- Ban Terpasang / Afkir / Vulkanisir tidak selalu punya gudang fisik
ALTER TABLE "inventory_bans" ALTER COLUMN "warehouse_id" DROP NOT NULL;