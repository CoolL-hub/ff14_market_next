import { getCategories } from "@src/lib/data/categories";
import { Categories } from "../../../../generated/prisma/client";

export const dynamic = "force-static";

export async function GET() {
  const data: Categories[] = await getCategories();

  return Response.json({ data });
}
