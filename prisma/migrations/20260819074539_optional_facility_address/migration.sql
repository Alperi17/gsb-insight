-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Facility" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sourceRow" INTEGER NOT NULL,
    "sequenceNumber" INTEGER NOT NULL,
    "district" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "blockNumber" TEXT,
    "parcelNumber" TEXT,
    "facilityType" TEXT NOT NULL,
    "constructionYear" INTEGER,
    "appraisedValue" TEXT,
    "ownership" TEXT,
    "owner" TEXT,
    "allocationStartDate" DATETIME,
    "allocationDuration" TEXT,
    "allocationEndDate" DATETIME,
    "operatingInstitution" TEXT,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Facility" ("address", "allocationDuration", "allocationEndDate", "allocationStartDate", "appraisedValue", "blockNumber", "constructionYear", "createdAt", "district", "facilityType", "id", "isSynthetic", "name", "operatingInstitution", "owner", "ownership", "parcelNumber", "sequenceNumber", "source", "sourceRow", "updatedAt") SELECT "address", "allocationDuration", "allocationEndDate", "allocationStartDate", "appraisedValue", "blockNumber", "constructionYear", "createdAt", "district", "facilityType", "id", "isSynthetic", "name", "operatingInstitution", "owner", "ownership", "parcelNumber", "sequenceNumber", "source", "sourceRow", "updatedAt" FROM "Facility";
DROP TABLE "Facility";
ALTER TABLE "new_Facility" RENAME TO "Facility";
CREATE UNIQUE INDEX "Facility_sourceRow_key" ON "Facility"("sourceRow");
CREATE UNIQUE INDEX "Facility_sequenceNumber_key" ON "Facility"("sequenceNumber");
CREATE INDEX "Facility_district_idx" ON "Facility"("district");
CREATE INDEX "Facility_facilityType_idx" ON "Facility"("facilityType");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
