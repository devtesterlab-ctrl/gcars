-- AlterTable
ALTER TABLE "tenants" ADD COLUMN     "hasCatalog" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "hasQuoter" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "quoterEmail" TEXT;
