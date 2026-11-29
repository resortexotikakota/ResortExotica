"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, CalendarCheck, Search, ShieldCheck } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "3D Explorer", icon: Compass },
    { href: "/book", label: "Book Everything", icon: CalendarCheck },
    { href: "/track", label: "Track Pass", icon: Search },
    { href: "/admin", label: "Staff Hub", icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#d4a359]/25 bg-[#fbf8f3]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f2e24] text-sm font-bold text-[#d4a359] shadow">
            RE
          </div>
          <div>
            <span className="font-serif-display block text-lg font-bold leading-none text-[#0f2e24]">
              Resort Exotika
            </span>
            <span className="block whitespace-nowrap text-[10px] font-medium uppercase tracking-wider text-[#b85d3b] sm:text-[11px]">
              <span className="sm:hidden">Kunadi · Kota</span>
              <span className="hidden sm:inline">Kunadi · Kota, Rajasthan</span>
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                  active
                    ? "bg-[#0f2e24] text-[#fbf8f3] shadow-sm"
                    : "text-[#1a1d1a]/80 hover:bg-[#0f2e24]/10 hover:text-[#0f2e24]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
