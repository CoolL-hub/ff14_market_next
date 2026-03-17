import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import prisma from "@src/lib/db";

export async function generateStaticParams() {
  const categories = await prisma.categories.findMany({
    select: { name: true },
  });

  return categories.map(c => ({
    category: `S${encodeURIComponent(c.name)}HD.png`,
  }));
}

export async function GET(req: NextRequest, context: { params: Promise<{ category: string }> }) {
  const { category } = await context.params;

  const filePath = path.join(process.cwd(), "src", "assets", "spritesheets", `${category}`);
  if (!fs.existsSync(filePath)) return new NextResponse("Not found", { status: 404 });

  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}