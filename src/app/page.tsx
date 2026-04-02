import { getCategories } from "@src/lib/data/categories";
import { getCategoryGroups } from "@src/lib/data/category-groups";
import prisma from "@src/lib/db";
import Link from "next/link";

import styles from "./home.module.scss";
import ItemsSearch from "@src/ui/ItemsSearch/ItemsSearch";

const ICONS_UNICODE: Record<string, string> = {
  ["Gladiator's Arms"]: "\\f001",
  ["Marauder's Arms"]: "\\f003",
  ["Dark Knight's Arms"]: "\\f032",
  ["Gunbreaker's Arms"]: "\\f037",
  ["Lancer's Arms"]: "\\f004",
  ["Reaper's Arms"]: "\\f039",
  ["Pugilist's Arms"]: "\\f002",
  ["Samurai's Arms"]: "\\f034",
  ["Rogue's Arms"]: "\\f106",
  ["Viper's Arms"]: "\\f030",
  ["Archer's Arms"]: "\\f005",
  ["Machinist's Arms"]: "\\f031",
  ["Dancer's Arms"]: "\\f038",
  ["Thaumaturge's Arms"]: "\\f108",
  ["Arcanist's Arms"]: "\\f109",
  ["Red Mage's Arms"]: "\\f035",
  ["Pictomancer's Arms"]: "\\f041",
  ["Conjurer's Arms"]: "\\f107",
  ["Scholar's Arms"]: "\\f028",
  ["Astrologian's Arms"]: "\\f171",
  ["Sage's Arms"]: "\\f040",
  ["Carpenter's Tools"]: "\\f008",
  ["Blacksmith's Tools"]: "\\f009",
  ["Armorer's Tools"]: "\\f010",
  ["Goldsmith's Tools"]: "\\f011",
  ["Leatherworker's Tools"]: "\\f012",
  ["Weaver's Tools"]: "\\f013",
  ["Alchemist's Tools"]: "\\f014",
  ["Culinarian's Tools"]: "\\f015",
  ["Miner's Tools"]: "\\f016",
  ["Botanist's Tools"]: "\\f017",
  ["Fisher's Tools"]: "\\f018",
  ["Fishing Tackle"]: "\\f123",
  ["Shields"]: "\\f110",
  ["Head"]: "\\f114",
  ["Body"]: "\\f083",
  ["Hands"]: "\\f085",
  ["Legs"]: "\\f087",
  ["Feet"]: "\\f088",
  ["Earrings"]: "\\f089",
  ["Necklaces"]: "\\f090",
  ["Bracelets"]: "\\f091",
  ["Rings"]: "\\f092",

  ["Medicine"]: "\\f136",
  ["Ingredients"]: "\\f137",
  ["Meals"]: "\\f146",
  ["Seafood"]: "\\f138",
  ["Stone"]: "\\f120",
  ["Metal"]: "\\f113",
  ["Lumber"]: "\\f141",
  ["Cloth"]: "\\f117",
  ["Leather"]: "\\f116",
  ["Bone"]: "\\f144",
  ["Reagents"]: "\\f118",
  ["Dyes"]: "\\f147",
  ["Weapon Parts"]: "\\f148",
  ["Materia"]: "\\f150",
  ["Crystals"]: "\\f151",
  ["Catalysts"]: "\\f152",
  ["Miscellany"]: "\\f153",
  ["Seasonal Miscellany"]: "\\f154",
  ["Registrable Miscellany"]: "\\f180",
  ["Minions"]: "\\f155",
  ["Airship/Submersible Components"]: "\\f169",
  ["Orchestrion Components"]: "\\f173",
  ["Exterior Fixtures"]: "\\f160",
  ["Interior Fixtures"]: "\\f161",
  ["Outdoor Furnishings"]: "\\f168",
  ["Furnishings"]: "\\f164",
  ["Chairs and Beds"]: "\\f165",
  ["Tables"]: "\\f162",
  ["Tabletop"]: "\\f163",
  ["Wall-mounted"]: "\\f166",
  ["Rugs"]: "\\f167",
  ["Gardening Items"]: "\\f174",
  ["Paintings"]: "\\f175",
};

export async function generateStaticParams() {
  return ["grid", "list"];
}

export default async function Home({ params, searchParams }: { params: string, searchParams: { v: "grid" | "list" } }) {
  const reqParams = params;
  const reqSearchParams = searchParams;

  console.log(reqParams)
  console.log(reqSearchParams)

  const categoryGroups = await prisma.categoryGroups.findMany({
    orderBy: {
      id: "asc",
    },
    include: {
      categories: {
        orderBy: {
          nOrder: "asc",
        },
      },
    },
  });

  function getUnicode(name: string): string {
    return ICONS_UNICODE[name] ?? "";
  }

  return (
    <div>
      <div className={`${styles.categoriesContainer}`}>
        <div className="flex justify-between">
          <span className="text-2xl font-bold">Groups</span>
          <div className={`${styles.gridViewAs}`}>
            <div className={`${styles.viewOption}`}>G</div>
            <div className={`${styles.viewOption}`}>L</div>
          </div>
        </div>

        {categoryGroups &&
          categoryGroups.length > 0 &&
          categoryGroups.map((group) => (
            <div
              key={group.id}
              className={`group-category-container ${styles.container}`}
            >
              <div className={`group-category ${styles.wrapper}`}>
                <div className={`${styles.categoryGroupTitle} max-lg:text-center`}>
                  {group.name}
                </div>
                <div className={`${styles.categoriesGrid}`}>
                  {group.categories &&
                    group.categories.length > 0 &&
                    group.categories
                      .filter((category) => category.groupId === group.id)
                      .map((category) => (
                        <Link
                          key={category.id}
                          className={`category category-${group.id}`}
                          title={category.name}
                          role="button"
                          href={`/${category.slug}`}
                          style={
                            {
                              "--icon": `'${getUnicode(category.name)}'`,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
