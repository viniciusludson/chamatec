"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Headset, LogOut, Menu, UserRound } from "lucide-react";

import { signOut } from "@/lib/auth-client";
import { ROLE_LABEL, type UserRole } from "@/lib/chamados";
import { NavLinks } from "@/components/layout/nav-links";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface HeaderProps {
  name: string;
  role: UserRole;
}

export function Header({ name, role }: HeaderProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      await signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      setLoading(false);
    }
  }

  return (
    <header className="flex h-20 items-center justify-between border-b bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Abrir menu de navegação"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>
          </SheetTrigger>

          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="border-b p-6">
              <SheetTitle className="flex items-center gap-3 text-lg">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Headset size={23} />
                </span>
                <span>ChamaTec</span>
              </SheetTitle>
              <p className="text-sm text-slate-500">Gestão de chamados</p>
            </SheetHeader>

            <NavLinks
              role={role}
              wrap={(link, key) => (
                <SheetClose asChild key={key}>
                  {link}
                </SheetClose>
              )}
            />
          </SheetContent>
        </Sheet>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Painel de suporte
          </h2>

          <p className="hidden text-sm text-slate-500 sm:block">
            Acompanhe seus chamados em um só lugar.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden items-center gap-3 sm:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
            <UserRound size={20} />
          </div>

          <div className="leading-tight">
            <p className="text-sm font-medium text-slate-700">{name}</p>
            <Badge variant="outline" className="mt-0.5">
              {ROLE_LABEL[role]}
            </Badge>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut size={17} />
          {loading ? "Saindo..." : "Sair"}
        </button>
      </div>
    </header>
  );
}
