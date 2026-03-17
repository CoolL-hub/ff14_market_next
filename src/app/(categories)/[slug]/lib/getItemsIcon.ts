import ItemsHDManifest from "@src/assets/items_hd_manifest.json";
import { Items } from "../../../../../generated/prisma/client";

type ItemsManifest = Record<string, Record<string, { wo: number; ho: number }>>;

export function getCategoryItemImages(categoryName: string, items: Items[]) {
  const categoryManifest =
    (ItemsHDManifest as ItemsManifest)[categoryName] ?? {};

  return items.map((item) => {
    const img = categoryManifest[item.id];
    return {
      ...item,
      id: item.id,
      style: img
        ? {
            backgroundImage: `url("/api/sprites/S${encodeURIComponent(categoryName)}HD.png")`,
            backgroundPosition: `${-img.wo}px ${-img.ho}px`,
            width: "64px",
            height: "64px",
          }
        : {
            width: "64px",
            height: "64px",
            background: "linear-gradient(160deg, #ff007f 0%, #ff003f 80%)",
          },
    };
  });
}
