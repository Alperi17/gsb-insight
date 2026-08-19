import { importFacilities } from "@/lib/imports/facilities";
import { prisma } from "@/lib/prisma";

try {
  const count = await importFacilities(prisma);
  console.log(`Tesis importu tamamlandı: ${count} kayıt.`);
} finally {
  await prisma.$disconnect();
}
