import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";

const users = [
  { email: "viewer@gsbinsight.local", role: "VIEWER" as const, password: process.env.DEMO_VIEWER_PASSWORD },
  { email: "manager@gsbinsight.local", role: "DATA_MANAGER" as const, password: process.env.DEMO_MANAGER_PASSWORD },
];

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Demo kullanıcıları production ortamında oluşturulamaz.");
  if (users.some((user) => !user.password || user.password.length < 12)) {
    throw new Error("Development demo parolaları environment değişkenlerinde en az 12 karakter olarak tanımlanmalıdır.");
  }
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { passwordHash: await hashPassword(user.password!), role: user.role },
      create: { email: user.email, passwordHash: await hashPassword(user.password!), role: user.role },
    });
  }
  console.log("Development authentication kullanıcıları hazırlandı.");
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
