import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { WishlistManager } from "@/components/WishlistManager";

export default async function WishlistPage() {
  const session = await getSession();
  if (!session) return null; // guarded by (app)/layout.tsx

  const items = await db.wishlistItem.findMany({
    where: { userId: session.userId },
    include: { skinCatalog: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="px-4 py-4">
      <h1 className="mb-3 text-lg font-semibold text-steam-text-bright">Minha wishlist</h1>
      <WishlistManager initialItems={items} />
    </div>
  );
}
