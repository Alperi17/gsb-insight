-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Event" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "eventDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "status" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 0,
    "participantCount" INTEGER NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Event" ("category", "code", "createdAt", "district", "eventDate", "id", "isSynthetic", "participantCount", "source", "status", "title", "updatedAt") SELECT "category", "code", "createdAt", "district", "eventDate", "id", "isSynthetic", "participantCount", "source", "status", "title", "updatedAt" FROM "Event";
DROP TABLE "Event";
ALTER TABLE "new_Event" RENAME TO "Event";
CREATE UNIQUE INDEX "Event_code_key" ON "Event"("code");
CREATE INDEX "Event_district_idx" ON "Event"("district");
CREATE INDEX "Event_category_idx" ON "Event"("category");
CREATE INDEX "Event_eventDate_idx" ON "Event"("eventDate");
CREATE INDEX "Event_status_idx" ON "Event"("status");
CREATE TABLE "new_PersonnelStat" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "department" TEXT NOT NULL,
    "district" TEXT NOT NULL DEFAULT 'Merkez',
    "title" TEXT NOT NULL DEFAULT 'Memur',
    "employeeCount" INTEGER NOT NULL,
    "snapshotDate" DATETIME NOT NULL,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_PersonnelStat" ("createdAt", "department", "employeeCount", "generationSeed", "id", "isSynthetic", "snapshotDate", "source") SELECT "createdAt", "department", "employeeCount", "generationSeed", "id", "isSynthetic", "snapshotDate", "source" FROM "PersonnelStat";
DROP TABLE "PersonnelStat";
ALTER TABLE "new_PersonnelStat" RENAME TO "PersonnelStat";
CREATE INDEX "PersonnelStat_snapshotDate_idx" ON "PersonnelStat"("snapshotDate");
CREATE INDEX "PersonnelStat_district_idx" ON "PersonnelStat"("district");
CREATE INDEX "PersonnelStat_title_idx" ON "PersonnelStat"("title");
CREATE UNIQUE INDEX "PersonnelStat_department_snapshotDate_key" ON "PersonnelStat"("department", "snapshotDate");
CREATE TABLE "new_SportBranchMetric" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sportBranchId" INTEGER NOT NULL,
    "athleteCount" INTEGER NOT NULL,
    "ageUnder18Count" INTEGER NOT NULL DEFAULT 0,
    "age18To25Count" INTEGER NOT NULL DEFAULT 0,
    "ageOver25Count" INTEGER NOT NULL DEFAULT 0,
    "facilityId" INTEGER,
    "snapshotDate" DATETIME NOT NULL,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SportBranchMetric_sportBranchId_fkey" FOREIGN KEY ("sportBranchId") REFERENCES "SportBranch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SportBranchMetric_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_SportBranchMetric" ("athleteCount", "createdAt", "generationSeed", "id", "isSynthetic", "snapshotDate", "sportBranchId") SELECT "athleteCount", "createdAt", "generationSeed", "id", "isSynthetic", "snapshotDate", "sportBranchId" FROM "SportBranchMetric";
DROP TABLE "SportBranchMetric";
ALTER TABLE "new_SportBranchMetric" RENAME TO "SportBranchMetric";
CREATE INDEX "SportBranchMetric_facilityId_idx" ON "SportBranchMetric"("facilityId");
CREATE UNIQUE INDEX "SportBranchMetric_sportBranchId_snapshotDate_key" ON "SportBranchMetric"("sportBranchId", "snapshotDate");
CREATE TABLE "new_SupportTicket" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'Genel',
    "priority" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "openedAt" DATETIME NOT NULL,
    "resolvedAt" DATETIME,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_SupportTicket" ("category", "code", "createdAt", "generationSeed", "id", "isSynthetic", "openedAt", "priority", "resolvedAt", "source", "status", "updatedAt") SELECT "category", "code", "createdAt", "generationSeed", "id", "isSynthetic", "openedAt", "priority", "resolvedAt", "source", "status", "updatedAt" FROM "SupportTicket";
DROP TABLE "SupportTicket";
ALTER TABLE "new_SupportTicket" RENAME TO "SupportTicket";
CREATE UNIQUE INDEX "SupportTicket_code_key" ON "SupportTicket"("code");
CREATE INDEX "SupportTicket_category_idx" ON "SupportTicket"("category");
CREATE INDEX "SupportTicket_unit_idx" ON "SupportTicket"("unit");
CREATE INDEX "SupportTicket_priority_idx" ON "SupportTicket"("priority");
CREATE INDEX "SupportTicket_status_idx" ON "SupportTicket"("status");
CREATE INDEX "SupportTicket_openedAt_idx" ON "SupportTicket"("openedAt");
CREATE TABLE "new_YouthCenter" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "activeMemberCount" INTEGER NOT NULL,
    "activityRoomCount" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 0,
    "activityCount" INTEGER NOT NULL DEFAULT 0,
    "participantCount" INTEGER NOT NULL DEFAULT 0,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_YouthCenter" ("activeMemberCount", "activityRoomCount", "code", "createdAt", "district", "id", "isSynthetic", "name", "source", "updatedAt") SELECT "activeMemberCount", "activityRoomCount", "code", "createdAt", "district", "id", "isSynthetic", "name", "source", "updatedAt" FROM "YouthCenter";
DROP TABLE "YouthCenter";
ALTER TABLE "new_YouthCenter" RENAME TO "YouthCenter";
CREATE UNIQUE INDEX "YouthCenter_code_key" ON "YouthCenter"("code");
CREATE INDEX "YouthCenter_district_idx" ON "YouthCenter"("district");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
