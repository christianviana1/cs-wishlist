/**
 * Imports the community-maintained CS2 skin dataset from ByMykel/CSGO-API
 * into our SkinCatalog table, so the wishlist search doesn't depend on
 * live-fetching it on every request. Safe to re-run — it upserts by id.
 *
 * Usage: npm run ingest:skins
 */
import "dotenv/config";
import { db } from "@/lib/db";

const SKINS_FEED_URL = "https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json";

type FeedSkin = {
  id: string;
  name: string;
  weapon?: { name: string } | null;
  pattern?: { name: string } | null;
  rarity?: { name: string } | null;
  image: string;
};

async function main() {
  console.log(`Fetching skin feed from ${SKINS_FEED_URL}...`);
  const response = await fetch(SKINS_FEED_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch skin feed: ${response.status}`);
  }
  const skins: FeedSkin[] = await response.json();
  console.log(`Fetched ${skins.length} skins. Upserting into SkinCatalog...`);

  let count = 0;
  for (const skin of skins) {
    if (!skin.weapon?.name) continue; // skip malformed entries with no weapon

    await db.skinCatalog.upsert({
      where: { id: skin.id },
      create: {
        id: skin.id,
        marketHashName: skin.name,
        weapon: skin.weapon.name,
        skinName: skin.pattern?.name ?? null,
        rarity: skin.rarity?.name ?? null,
        imageUrl: skin.image,
      },
      update: {
        marketHashName: skin.name,
        weapon: skin.weapon.name,
        skinName: skin.pattern?.name ?? null,
        rarity: skin.rarity?.name ?? null,
        imageUrl: skin.image,
      },
    });
    count++;
  }

  console.log(`Done. Upserted ${count} skins.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
