import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { getUserInventory } from "@/lib/inventory-service";
import { SkinDetail } from "@/components/SkinDetail";

export default async function InventoryItemPage({
  params,
}: {
  params: Promise<{ assetId: string }>;
}) {
  const session = await getSession();
  if (!session) return null; // guarded by (app)/layout.tsx

  const { assetId } = await params;
  const { items } = await getUserInventory(session.userId, session.steamId64);
  const item = items.find((entry) => entry.assetId === assetId);

  if (!item) {
    notFound();
  }

  return (
    <SkinDetail
      name={item.name}
      iconUrl={item.iconUrl}
      rarity={item.rarity}
      weapon={item.name.split(" | ")[0]}
      exterior={item.exterior}
      stickers={item.stickers}
      showFloatPlaceholder
    />
  );
}
