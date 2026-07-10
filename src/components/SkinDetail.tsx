import Image from "next/image";
import { rarityColor } from "@/lib/rarity";
import { steamEconImageUrl } from "@/lib/steam";
import { WallpaperExport } from "@/components/WallpaperExport";

export function SkinDetail({
  name,
  iconUrl,
  rarity,
  weapon,
  exterior,
  stickers,
  showFloatPlaceholder,
  extra,
}: {
  name: string;
  iconUrl: string;
  rarity: string | null;
  weapon?: string | null;
  exterior?: string | null;
  stickers?: string[];
  showFloatPlaceholder?: boolean;
  extra?: React.ReactNode;
}) {
  const color = rarityColor(rarity);
  const largeIconUrl = steamEconImageUrl(iconUrl, "512x512");

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4 px-4 py-4">
      <div
        className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border-b-4"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${color}40, var(--steam-bg) 75%)`,
          borderColor: color,
        }}
      >
        <Image src={largeIconUrl} alt={name} fill className="object-contain p-8" unoptimized priority />
      </div>

      <div>
        <h1 className="text-xl font-semibold text-steam-text-bright">{name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {weapon && (
            <span className="rounded-full bg-steam-card px-3 py-1 text-steam-text">{weapon}</span>
          )}
          {rarity && (
            <span
              className="rounded-full px-3 py-1 font-medium"
              style={{ backgroundColor: `${color}33`, color }}
            >
              {rarity}
            </span>
          )}
          {exterior && (
            <span className="rounded-full bg-steam-card px-3 py-1 text-steam-text">{exterior}</span>
          )}
        </div>
      </div>

      {stickers && stickers.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-steam-text-bright">Adesivos aplicados</h2>
          <div className="flex flex-wrap gap-2">
            {stickers.map((sticker, index) => (
              <span
                key={`${sticker}-${index}`}
                className="rounded-md border border-steam-border bg-steam-card px-2 py-1 text-xs text-steam-text"
              >
                {sticker}
              </span>
            ))}
          </div>
        </div>
      )}

      {showFloatPlaceholder && (
        <p className="rounded-md border border-steam-border bg-steam-card px-3 py-2 text-xs text-steam-text-muted">
          Float exato, padrão (paint seed) e posição dos adesivos: em breve — isso exige conexão direta
          com o Game Coordinator da Steam, que ainda não está disponível.
        </p>
      )}

      {extra}

      <WallpaperExport imageUrl={iconUrl} name={name} color={color} />
    </div>
  );
}
