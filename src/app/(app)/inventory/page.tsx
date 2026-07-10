import { getSession } from "@/lib/session";
import { getUserInventory } from "@/lib/inventory-service";
import { SteamInventoryError } from "@/lib/steam";
import { SkinCard } from "@/components/SkinCard";

export default async function InventoryPage() {
  const session = await getSession();
  if (!session) return null; // guarded by (app)/layout.tsx

  let items: Awaited<ReturnType<typeof getUserInventory>>["items"] = [];
  let warning: string | null = null;
  let errorMessage: string | null = null;

  try {
    const result = await getUserInventory(session.userId, session.steamId64);
    items = result.items;
    warning = result.warning ?? null;
  } catch (error) {
    errorMessage =
      error instanceof SteamInventoryError
        ? error.message
        : "Não foi possível carregar o inventário agora.";
  }

  return (
    <div className="px-4 py-4">
      <h1 className="mb-3 text-lg font-semibold text-steam-text-bright">Meu inventário</h1>

      {errorMessage && (
        <p className="mb-3 rounded-md bg-red-950 px-4 py-2 text-sm text-red-300">{errorMessage}</p>
      )}
      {warning && (
        <p className="mb-3 rounded-md bg-yellow-950 px-4 py-2 text-sm text-yellow-300">{warning}</p>
      )}
      {!errorMessage && items.length === 0 && (
        <p className="text-sm text-steam-text-muted">Nenhum item encontrado no inventário de CS2.</p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => (
          <SkinCard
            key={item.assetId}
            name={item.name}
            iconUrl={item.iconUrl}
            exterior={item.exterior}
            rarity={item.rarity}
            href={`/inventory/${item.assetId}`}
          />
        ))}
      </div>
    </div>
  );
}
