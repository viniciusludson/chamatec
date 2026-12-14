"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { getNavItems } from "@/components/layout/nav-items";
import type { UserRole } from "@/lib/chamados";

interface NavLinksProps {
  role: UserRole;
  // Permite envolver cada link (ex.: SheetClose no menu mobile).
  wrap?: (link: React.ReactElement, key: string) => React.ReactNode;
}

export function NavLinks({ role, wrap }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-2 px-4 py-6">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Menu principal
      </p>

      {getNavItems(role).map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        const link = (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
              active
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon size={20} />
            {item.name}
          </Link>
        );

        return wrap ? wrap(link, item.href) : link;
      })}
    </nav>
  );
}
