import Image from "next/image";
import { LogoutButton } from "@/components/LogoutButton";
import { BottomNav } from "@/components/BottomNav";

export function NavBar({ personaName, avatarUrl }: { personaName: string; avatarUrl: string }) {
  return (
    <>
      <header className="flex items-center justify-between border-b border-steam-border bg-steam-header px-4 py-3">
        <div className="flex items-center gap-2">
          <Image src="/brand/ctap-logo.png" alt="ctap" width={612} height={408} className="h-6 w-auto" />
          <span className="text-sm font-semibold tracking-wide text-steam-text-bright">CS Wishlist</span>
        </div>
        <div className="flex items-center gap-3">
          <Image src={avatarUrl} alt={personaName} width={28} height={28} className="rounded" unoptimized />
          <span className="text-sm text-steam-text">{personaName}</span>
          <LogoutButton />
        </div>
      </header>

      <BottomNav />
    </>
  );
}
