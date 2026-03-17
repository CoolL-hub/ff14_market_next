import React from "react";
import prisma from "@src/lib/db";
import { notFound } from "next/navigation";
import { getCategoryItemImages } from "../lib/getItemsIcon";
import Breadcrumb from "@src/ui/Breadcrumb/Breadcrumb";

// export async function generateStaticParams() {
//   const items = await prisma.items.findMany({
//     select: { slug: true, category: true }
//   });

//   return items.map((item) => ({
//     slug: item.category.slug,
//     // itemSlug: item.slug
//   }));
// }

async function ItemsPage({
  params,
}: {
  params: Promise<{ itemSlug: string }>;
}) {
  const reqParams = await params;
  const item = await prisma.items.findUnique({
    where: { slug: reqParams.itemSlug },
  });
  const category = await prisma.categories.findUnique({
    where: { id: item?.categoryId },
  });

  if (!item || !category) return notFound();

  const preprocessedItem = getCategoryItemImages(category.name, [
    {
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      slug: item.slug,
    },
  ]);

  return (
    <div>
      <Breadcrumb pathname={`/${category.slug}/${item.slug}`} />
      <div className="flex gap-3 flex-wrap items-center pt-10 pb-6">
        <div style={preprocessedItem[0].style} title={item.name}></div>
        <div className="text-2xl font-bold">{item.name}</div>
      </div>
    </div>
  );
}

export default ItemsPage;
