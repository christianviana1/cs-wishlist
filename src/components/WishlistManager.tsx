"use client";

import { useState, useTransition } from "react";
import { SkinCard } from "@/components/SkinCard";
import type { SkinCatalog, WishlistItem } from "@/generated/prisma/client";

type WishlistItemWithSkin = WishlistItem & { skinCatalog: SkinCatalog };

export function WishlistManager({ initialItems }: { initialItems: WishlistItemWithSkin[] }) {
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SkinCatalog[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const wishlistedSkinIds = new Set(items.map((item) => item.skinCatalogId));

  async function handleSearch(value: string) {
    setQuery(value);
    setError(null);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const response = await fetch(`/api/skins/search?q=${encodeURIComponent(value)}`);
      const data = await response.json();
      setResults(data.items ?? []);
    } finally {
      setIsSearching(false);
    }
  }

  async function handleAdd(skin: SkinCatalog) {
    setError(null);
    const response = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinCatalogId: skin.id }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Não foi possível adicionar essa skin.");
      return;
    }
    const { item } = await response.json();
    startTransition(() => setItems((prev) => [item, ...prev]));
  }

  async function handleRemove(id: string) {
    setError(null);
    const previous = items;
    setItems((prev) => prev.filter((item) => item.id !== id));
    const response = await fetch(`/api/wishlist/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Não foi possível remover essa skin.");
      setItems(previous);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <input
          type="search"
          value={query}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Buscar skin para adicionar (ex: AK-47 | Redline)"
          className="w-full rounded-md border border-steam-border bg-steam-card px-3 py-2 text-sm text-steam-text-bright placeholder:text-steam-text-muted focus:border-steam-accent focus:outline-none"
        />

        {isSearching && <p className="mt-2 text-xs text-steam-text-muted">Buscando...</p>}

        {results.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {results.map((skin) => (
              <SkinCard
                key={skin.id}
                name={skin.marketHashName}
                iconUrl={skin.imageUrl}
                rarity={skin.rarity}
                href={`/wishlist/${skin.id}`}
                action={
                  <button
                    onClick={() => handleAdd(skin)}
                    disabled={wishlistedSkinIds.has(skin.id)}
                    className="steam-btn-primary w-full rounded-md px-2 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {wishlistedSkinIds.has(skin.id) ? "Na wishlist" : "Adicionar"}
                  </button>
                }
              />
            ))}
          </div>
        )}
      </div>

      {error && <p className="rounded-md bg-red-950 px-4 py-2 text-sm text-red-300">{error}</p>}

      <div>
        {items.length === 0 ? (
          <p className="text-sm text-steam-text-muted">
            Sua wishlist está vazia. Busque uma skin acima para adicionar.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((item) => (
              <SkinCard
                key={item.id}
                name={item.skinCatalog.marketHashName}
                iconUrl={item.skinCatalog.imageUrl}
                rarity={item.skinCatalog.rarity}
                href={`/wishlist/${item.skinCatalog.id}`}
                action={
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="w-full rounded-md border border-steam-border px-2 py-1 text-xs font-medium text-steam-text hover:border-steam-accent hover:text-steam-accent"
                  >
                    Remover
                  </button>
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
