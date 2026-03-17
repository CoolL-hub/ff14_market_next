import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import fs from "fs";
import path from "path";
import slugify from "slugify";

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const seedDir = path.join(__dirname, "queries");

  // Read all files
  const files = fs
    .readdirSync(seedDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const filePath = path.join(seedDir, file);
    const sql = fs.readFileSync(filePath, "utf-8");

    console.log(`Running ${file}...`);

    await prisma.$executeRawUnsafe(sql);
  }

  await Promise.all([
    syncSlugs(prisma.categories),
    syncSlugs(prisma.categoryGroups),
    syncSlugs(prisma.items),
]);
}

function makeSlug(name: string) {
  return slugify(name, {
    lower: true,
    strict: true,
    trim: true,
  });
}

type SlugModel = {
  findMany: () => Promise<{ id: number; name: string; slug: string | null }[]>;
  update: (args: {
    where: { id: number };
    data: { slug: string };
  }) => Promise<unknown>;
};
async function syncSlugs(model: SlugModel) {
  const records = await model.findMany();

  for (const record of records) {
    const slug = makeSlug(record.name);

    if (slug === record.slug) continue;

    await model.update({
      where: { id: record.id },
      data: { slug },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
