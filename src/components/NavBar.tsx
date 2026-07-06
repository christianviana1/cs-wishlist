import Link from "next/link";
import Image from "next/image";
import { LogoutButton } from "@/components/LogoutButton";

export function NavBar({ personaName, avatarUrl }: { personaName: string; avatarUrl: string }) {
  return (
    <>
      <header className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <span className="text-sm font-semibold">CS Wishlist</span>
        <div className="flex items-center gap-3">
          <Image src={avatarUrl} alt={personaName} width={28} height={28} className="rounded" />
          <span className="text-sm text-zinc-600 dark:text-zinc-300">{personaName}</span>
          <LogoutButton />
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
        <Link
          href="/inventory"
          className="flex flex-1 flex-col items-center gap-0.5 py-3 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Inventário
        </Link>
        <Link
          href="/wishlist"
          className="flex flex-1 flex-col items-center gap-0.5 py-3 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Wishlist
        </Link>
      </nav>
    </>
  );
}
