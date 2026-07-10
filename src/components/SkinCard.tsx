import Image from "next/image";
import Link from "next/link";
import { rarityColor } from "@/lib/rarity";

export function SkinCard({
  name,
  iconUrl,
  exterior,
  rarity,
  action,
  href,
}: {
  name: string;
  iconUrl: string;
  exterior?: string | null;
  rarity?: string | null;
  action?: React.ReactNode;
  href?: string;
}) {
  const color = rarityColor(rarity);
  const className =
    "flex flex-col overflow-hidden rounded-md border-b-4 bg-steam-card transition-colors hover:bg-steam-card-hover";

  const content = (
    <>
      <div
        className="relative aspect-square w-full"
        style={{ background: `radial-gradient(circle at 50% 40%, ${color}33, transparent 70%)` }}
      >
        <Image src={iconUrl} alt={name} fill className="object-contain p-3" unoptimized />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <p className="line-clamp-2 text-xs font-medium text-steam-text-bright">{name}</p>
        {exterior && <p className="text-[11px] text-steam-text-muted">{exterior}</p>}
        {action && (
          <div className="mt-auto pt-1" onClick={(event) => event.stopPropagation()}>
            {action}
          </div>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className} style={{ borderColor: color }}>
        {content}
      </Link>
    );
  }

  return (
    <div className={className} style={{ borderColor: color }}>
      {content}
    </div>
  );
}
