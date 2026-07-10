"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/inventory", label: "Inventário" },
  { href: "/wishlist", label: "Wishlist" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-steam-border bg-steam-header">
      {TABS.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-1 flex-col items-center gap-1 border-t-2 py-3 text-xs font-medium transition-colors ${
              isActive
                ? "border-steam-accent text-steam-accent"
                : "border-transparent text-steam-text-muted hover:text-steam-text"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
