import Image from "next/image";
import { rarityColor } from "@/lib/rarity";

export function SkinCard({
  name,
  iconUrl,
  exterior,
  rarity,
  action,
}: {
  name: string;
  iconUrl: string;
  exterior?: string | null;
  rarity?: string | null;
  action?: React.ReactNode;
}) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-lg border bg-white dark:bg-zinc-900"
      style={{ borderColor: rarityColor(rarity), borderWidth: 2 }}
    >
      <div className="relative aspect-square w-full bg-zinc-100 dark:bg-zinc-800">
        <Image src={iconUrl} alt={name} fill className="object-contain p-2" unoptimized />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <p className="line-clamp-2 text-xs font-medium">{name}</p>
        {exterior && <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{exterior}</p>}
        {action && <div className="mt-auto pt-1">{action}</div>}
      </div>
    </div>
  );
}
