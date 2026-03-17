import { getCategoryGroups } from "@src/lib/data/category-groups";
import { CategoryGroups } from "../../../../generated/prisma/client";

export const dynamic = "force-static";

export async function GET() {
  const data: CategoryGroups[] = await getCategoryGroups();

  return Response.json({ data });
}
