import { Items } from "../../../generated/prisma/browser";
import prisma from "@src/lib/db";

export async function getItems({ query }: { query?: string }): Promise<Items[]> {
  const data = await prisma.items.findMany({
    where: {
      name: {
        contains: query,
        mode: "insensitive"
      }
    }
  });

  return data;
}
