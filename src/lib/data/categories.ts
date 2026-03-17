import { Categories } from "../../../generated/prisma/client";
import prisma from "@src/lib/db";

export async function getCategories(): Promise<Categories[]> {
  const data = await prisma.categories.findMany({
    orderBy: {
      nOrder: "asc"
    }
  });

  return data;
}
