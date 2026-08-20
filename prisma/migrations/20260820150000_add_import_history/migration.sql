CREATE TABLE "ImportHistory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "importedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataGroup" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "totalRows" INTEGER NOT NULL,
    "insertedRows" INTEGER NOT NULL,
    "updatedRows" INTEGER NOT NULL,
    "skippedRows" INTEGER NOT NULL,
    "errorRows" INTEGER NOT NULL,
    "status" TEXT NOT NULL
);

CREATE INDEX "ImportHistory_importedAt_idx" ON "ImportHistory"("importedAt");
CREATE INDEX "ImportHistory_dataGroup_idx" ON "ImportHistory"("dataGroup");
