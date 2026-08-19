import { dormitories } from "@/data/real/dormitories";
import { sportBranches } from "@/data/real/sport-branches";
import { importFacilities } from "@/lib/imports/facilities";
import { prisma } from "@/lib/prisma";
import {
  buildEvents,
  buildPersonnelStats,
  buildSupportTickets,
  buildYouthCenters,
} from "@/lib/synthetic/datasets";
import {
  deterministicInteger,
  generateDormitoryOccupancy,
  SYNTHETIC_SEED,
  SYNTHETIC_SNAPSHOT_DATE,
} from "@/lib/synthetic/deterministic";

async function clearDatabase() {
  await prisma.dormitoryOccupancySnapshot.deleteMany();
  await prisma.sportBranchMetric.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.personnelStat.deleteMany();
  await prisma.event.deleteMany();
  await prisma.youthCenter.deleteMany();
  await prisma.sportBranch.deleteMany();
  await prisma.dormitory.deleteMany();
  await prisma.facility.deleteMany();
}

async function seedDormitories() {
  for (const dormitory of dormitories) {
    const created = await prisma.dormitory.create({ data: dormitory });

    await prisma.dormitoryOccupancySnapshot.create({
      data: {
        dormitoryId: created.id,
        currentOccupancy: generateDormitoryOccupancy(
          dormitory.name,
          dormitory.capacity,
        ),
        snapshotDate: SYNTHETIC_SNAPSHOT_DATE,
        generationSeed: SYNTHETIC_SEED,
        isSynthetic: true,
      },
    });
  }
}

async function seedSportBranches() {
  for (const branch of sportBranches) {
    const created = await prisma.sportBranch.create({ data: branch });

    await prisma.sportBranchMetric.create({
      data: {
        sportBranchId: created.id,
        athleteCount: deterministicInteger(
          `branch:${branch.name}:athletes`,
          Math.max(45, branch.coachCount * 35),
          branch.coachCount * 180 + 120,
        ),
        snapshotDate: SYNTHETIC_SNAPSHOT_DATE,
        generationSeed: SYNTHETIC_SEED,
        isSynthetic: true,
      },
    });
  }
}

async function main() {
  await clearDatabase();

  const facilityCount = await importFacilities(prisma);
  await seedDormitories();
  await prisma.youthCenter.createMany({ data: buildYouthCenters() });
  await prisma.event.createMany({ data: buildEvents() });
  await seedSportBranches();
  await prisma.personnelStat.createMany({ data: buildPersonnelStats() });
  await prisma.supportTicket.createMany({ data: buildSupportTickets() });

  console.log(
    JSON.stringify(
      {
        facilities: facilityCount,
        dormitories: dormitories.length,
        youthCenters: buildYouthCenters().length,
        events: buildEvents().length,
        sportBranches: sportBranches.length,
        personnelStats: buildPersonnelStats().length,
        supportTickets: buildSupportTickets().length,
      },
      null,
      2,
    ),
  );
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
