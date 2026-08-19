import { readFile } from "node:fs/promises";
import path from "node:path";

import { dormitories } from "@/data/real/dormitories";
import { sportBranches } from "@/data/real/sport-branches";
import { calculateDormitoryOccupancyMetrics } from "@/lib/metrics/dormitory";
import { prisma } from "@/lib/prisma";
import {
  generateDormitoryOccupancy,
  SYNTHETIC_SEED,
} from "@/lib/synthetic/deterministic";

type CheckResult = {
  name: string;
  passed: boolean;
  detail: string;
};

const checks: CheckResult[] = [];

function check(name: string, condition: boolean, detail: string) {
  checks.push({ name, passed: condition, detail });
}

async function main() {
  const facilities = await prisma.facility.findMany({
    orderBy: { sequenceNumber: "asc" },
  });
  const dormitoryRows = await prisma.dormitory.findMany({
    include: { snapshots: true },
  });

  check(
    "80 gerçek tesis kaydı",
    facilities.length === 80 && facilities.every((item) => !item.isSynthetic),
    `${facilities.length} kayıt; gerçek=${facilities.filter((item) => !item.isSynthetic).length}`,
  );
  check(
    "Tesis sıra numaraları korunuyor",
    facilities.every((item, index) => item.sequenceNumber === index + 1),
    "Sıra numaraları 1-80 ve benzersiz",
  );

  const capacityTotal = dormitoryRows.reduce((sum, item) => sum + item.capacity, 0);
  check(
    "11 gerçek yurt kaydı",
    dormitoryRows.length === 11 && dormitoryRows.every((item) => !item.isSynthetic),
    `${dormitoryRows.length} kayıt`,
  );
  check(
    "Toplam yurt kapasitesi 14.174",
    capacityTotal === 14_174,
    `Toplam kapasite=${capacityTotal}`,
  );

  const occupancyChecks = dormitoryRows.map((dormitory) => {
    const snapshot = dormitory.snapshots[0];
    if (!snapshot) {
      return false;
    }

    const generatedAgain = generateDormitoryOccupancy(
      dormitory.name,
      dormitory.capacity,
    );
    const metrics = calculateDormitoryOccupancyMetrics(
      dormitory.capacity,
      snapshot.currentOccupancy,
    );

    return (
      snapshot.isSynthetic &&
      snapshot.generationSeed === SYNTHETIC_SEED &&
      snapshot.currentOccupancy === generatedAgain &&
      metrics.emptyCapacity === dormitory.capacity - snapshot.currentOccupancy &&
      metrics.occupancyRate >= 78 &&
      metrics.occupancyRate <= 96
    );
  });

  check(
    "Deterministik ve gerçekçi yurt doluluğu",
    occupancyChecks.every(Boolean),
    `${occupancyChecks.filter(Boolean).length}/${occupancyChecks.length} snapshot geçti`,
  );

  const syntheticCounts = {
    youthCenters: await prisma.youthCenter.count({ where: { isSynthetic: true } }),
    events: await prisma.event.count({ where: { isSynthetic: true } }),
    branchMetrics: await prisma.sportBranchMetric.count({ where: { isSynthetic: true } }),
    personnelStats: await prisma.personnelStat.count({ where: { isSynthetic: true } }),
    supportTickets: await prisma.supportTicket.count({ where: { isSynthetic: true } }),
  };
  check(
    "Tüm sentetik veri grupları işaretli",
    Object.values(syntheticCounts).every((count) => count > 0),
    JSON.stringify(syntheticCounts),
  );

  const schema = await readFile(
    path.join(process.cwd(), "prisma", "schema.prisma"),
    "utf8",
  );
  const combinedSeedText = JSON.stringify({ dormitories, sportBranches });
  const phonePattern = /(?:\+?90|0)?\s*5\d{2}(?:\s*\d{2,3}){3,4}/;

  check(
    "Hesaplanan yurt alanları DB'de tutulmuyor",
    !schema.includes("emptyCapacity") && !schema.includes("occupancyRate"),
    "emptyCapacity ve occupancyRate şemada yok",
  );
  check(
    "Kişisel iletişim alanı veya telefon verisi yok",
    !/phone|telephone|coachName|personName/i.test(schema) &&
      !phonePattern.test(combinedSeedText),
    "Şema ve seed girdileri kontrol edildi",
  );

  const failed = checks.filter((item) => !item.passed);
  console.table(checks);

  if (failed.length > 0) {
    throw new Error(`${failed.length} kabul kriteri başarısız.`);
  }
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
