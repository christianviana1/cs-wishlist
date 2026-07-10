"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function WishlistToggle({
  skinCatalogId,
  initialWishlistItemId,
}: {
  skinCatalogId: string;
  initialWishlistItemId: string | null;
}) {
  const [wishlistItemId, setWishlistItemId] = useState(initialWishlistItemId);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  async function handleAdd() {
    setError(null);
    const response = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinCatalogId }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Não foi possível adicionar essa skin.");
      return;
    }
    const { item } = await response.json();
    startTransition(() => {
      setWishlistItemId(item.id);
      router.refresh();
    });
  }

  async function handleRemove() {
    if (!wishlistItemId) return;
    setError(null);
    const response = await fetch(`/api/wishlist/${wishlistItemId}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Não foi possível remover essa skin.");
      return;
    }
    startTransition(() => {
      setWishlistItemId(null);
      router.refresh();
    });
  }

  return (
    <div>
      <button
        onClick={wishlistItemId ? handleRemove : handleAdd}
        disabled={isPending}
        className={
          wishlistItemId
            ? "w-full rounded-md border border-steam-border px-4 py-2 text-sm font-medium text-steam-text hover:border-steam-accent hover:text-steam-accent disabled:opacity-50"
            : "steam-btn-primary w-full rounded-md px-4 py-2 text-sm font-semibold disabled:opacity-50"
        }
      >
        {wishlistItemId ? "Remover da wishlist" : "Adicionar à wishlist"}
      </button>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  );
}
