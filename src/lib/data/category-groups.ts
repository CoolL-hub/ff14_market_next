import { CategoryGroups } from "../../../generated/prisma/client";
import prisma from "../db";

export async function getCategoryGroups(): Promise<CategoryGroups[]> {
  const data = await prisma.categoryGroups.findMany({
    orderBy: {
      id: "asc"
    }
  });

  return data;
}
