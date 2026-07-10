import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { SkinDetail } from "@/components/SkinDetail";
import { WishlistToggle } from "@/components/WishlistToggle";

export default async function WishlistItemPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return null; // guarded by (app)/layout.tsx

  const { id } = await params;
  const skin = await db.skinCatalog.findUnique({ where: { id } });
  if (!skin) {
    notFound();
  }

  const wishlistItem = await db.wishlistItem.findUnique({
    where: { userId_skinCatalogId: { userId: session.userId, skinCatalogId: skin.id } },
  });

  return (
    <SkinDetail
      name={skin.marketHashName}
      iconUrl={skin.imageUrl}
      rarity={skin.rarity}
      weapon={skin.weapon}
      extra={<WishlistToggle skinCatalogId={skin.id} initialWishlistItemId={wishlistItem?.id ?? null} />}
    />
  );
}
