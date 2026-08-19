import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";

const databasePath = path.resolve("prisma", "dev.db").replaceAll("\\", "/");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: `file:${databasePath}`,
  },
});
