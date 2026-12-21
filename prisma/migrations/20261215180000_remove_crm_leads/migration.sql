-- DropForeignKey
ALTER TABLE "activities" DROP CONSTRAINT "activities_leadId_fkey";
ALTER TABLE "activities" DROP CONSTRAINT "activities_tenantId_fkey";
ALTER TABLE "activities" DROP CONSTRAINT "activities_userId_fkey";
ALTER TABLE "leads" DROP CONSTRAINT "leads_tenantId_fkey";
ALTER TABLE "leads" DROP CONSTRAINT "leads_vehicleId_fkey";

-- DropTable
DROP TABLE "activities";
DROP TABLE "leads";

-- DropEnum
DROP TYPE "ActivityType";
DROP TYPE "LeadSource";
DROP TYPE "LeadStatus";
