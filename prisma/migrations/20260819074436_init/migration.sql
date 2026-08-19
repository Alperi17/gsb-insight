-- CreateTable
CREATE TABLE "Facility" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sourceRow" INTEGER NOT NULL,
    "sequenceNumber" INTEGER NOT NULL,
    "district" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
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

-- CreateTable
CREATE TABLE "Dormitory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DormitoryOccupancySnapshot" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dormitoryId" INTEGER NOT NULL,
    "currentOccupancy" INTEGER NOT NULL,
    "snapshotDate" DATETIME NOT NULL,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DormitoryOccupancySnapshot_dormitoryId_fkey" FOREIGN KEY ("dormitoryId") REFERENCES "Dormitory" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "YouthCenter" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "activeMemberCount" INTEGER NOT NULL,
    "activityRoomCount" INTEGER NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Event" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "eventDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "participantCount" INTEGER NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SportBranch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "coachCount" INTEGER NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SportBranchMetric" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sportBranchId" INTEGER NOT NULL,
    "athleteCount" INTEGER NOT NULL,
    "snapshotDate" DATETIME NOT NULL,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SportBranchMetric_sportBranchId_fkey" FOREIGN KEY ("sportBranchId") REFERENCES "SportBranch" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PersonnelStat" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "department" TEXT NOT NULL,
    "employeeCount" INTEGER NOT NULL,
    "snapshotDate" DATETIME NOT NULL,
    "generationSeed" TEXT NOT NULL,
    "isSynthetic" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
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

-- CreateIndex
CREATE UNIQUE INDEX "Facility_sourceRow_key" ON "Facility"("sourceRow");

-- CreateIndex
CREATE UNIQUE INDEX "Facility_sequenceNumber_key" ON "Facility"("sequenceNumber");

-- CreateIndex
CREATE INDEX "Facility_district_idx" ON "Facility"("district");

-- CreateIndex
CREATE INDEX "Facility_facilityType_idx" ON "Facility"("facilityType");

-- CreateIndex
CREATE UNIQUE INDEX "Dormitory_name_key" ON "Dormitory"("name");

-- CreateIndex
CREATE INDEX "Dormitory_district_idx" ON "Dormitory"("district");

-- CreateIndex
CREATE INDEX "Dormitory_gender_idx" ON "Dormitory"("gender");

-- CreateIndex
CREATE INDEX "DormitoryOccupancySnapshot_snapshotDate_idx" ON "DormitoryOccupancySnapshot"("snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "DormitoryOccupancySnapshot_dormitoryId_snapshotDate_key" ON "DormitoryOccupancySnapshot"("dormitoryId", "snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "YouthCenter_code_key" ON "YouthCenter"("code");

-- CreateIndex
CREATE INDEX "YouthCenter_district_idx" ON "YouthCenter"("district");

-- CreateIndex
CREATE UNIQUE INDEX "Event_code_key" ON "Event"("code");

-- CreateIndex
CREATE INDEX "Event_district_idx" ON "Event"("district");

-- CreateIndex
CREATE INDEX "Event_category_idx" ON "Event"("category");

-- CreateIndex
CREATE INDEX "Event_eventDate_idx" ON "Event"("eventDate");

-- CreateIndex
CREATE INDEX "Event_status_idx" ON "Event"("status");

-- CreateIndex
CREATE UNIQUE INDEX "SportBranch_name_key" ON "SportBranch"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SportBranchMetric_sportBranchId_snapshotDate_key" ON "SportBranchMetric"("sportBranchId", "snapshotDate");

-- CreateIndex
CREATE INDEX "PersonnelStat_snapshotDate_idx" ON "PersonnelStat"("snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "PersonnelStat_department_snapshotDate_key" ON "PersonnelStat"("department", "snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "SupportTicket_code_key" ON "SupportTicket"("code");

-- CreateIndex
CREATE INDEX "SupportTicket_category_idx" ON "SupportTicket"("category");

-- CreateIndex
CREATE INDEX "SupportTicket_priority_idx" ON "SupportTicket"("priority");

-- CreateIndex
CREATE INDEX "SupportTicket_status_idx" ON "SupportTicket"("status");

-- CreateIndex
CREATE INDEX "SupportTicket_openedAt_idx" ON "SupportTicket"("openedAt");
