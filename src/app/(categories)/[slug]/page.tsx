import React from "react";
import prisma from "@src/lib/db";
import { notFound } from "next/navigation";
import { getCategoryItemImages } from "./lib/getItemsIcon";
import Link from "next/link";
import Breadcrumb from "@src/ui/Breadcrumb/Breadcrumb";
import SearchInput from "@src/ui/SearchInput/SearchInput";

export async function generateStaticParams() {
  const categories = await prisma.categories.findMany({
    select: { slug: true },
  });

  return categories.map(c => ({
    slug: c.slug,
  }));
}

async function ItemsPage({ params, searchParams }: { params: Promise<{ slug: string }>, searchParams: Promise<{ q: string }> }) {
  const reqParams = await params;
  const reqSearchParams = await searchParams;
  const category = await prisma.categories.findUnique({
    where: {
      slug: reqParams.slug
    },
    include: {
      items: {
        where: {
          name: {
            contains: reqSearchParams.q,
            mode: "insensitive"
          }
        }
      },
    },
  });

  if (!category) return notFound();

  const preprocessedItems = getCategoryItemImages(category.name, category.items);

  return (
    <div>
      {/* <Breadcrumb pathname={`/${category.slug}`}/> */}
      {/* <SearchInput /> */}
      <div className="text-2xl font-bold pt-6 pb-6">{ category.name }</div>
      <div className="flex gap-3 flex-wrap max-sm:flex-col">
        {preprocessedItems.map(item => (
          <Link key={item.id} href={`/${category.slug}/${item.slug}`} title={item.name} className="flex items-center gap-4">
            <div style={item.style}></div>
            <div className="sm:hidden">{ item.name }</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default ItemsPage;
