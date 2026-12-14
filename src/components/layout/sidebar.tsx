import { Headset } from "lucide-react";

import { NavLinks } from "@/components/layout/nav-links";
import type { UserRole } from "@/lib/chamados";

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r bg-white md:flex">
      <div className="flex h-20 items-center gap-3 border-b px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Headset size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">ChamaTec</h1>
          <p className="text-xs text-slate-500">Gestão de chamados</p>
        </div>
      </div>

      <NavLinks role={role} />

      <div className="border-t p-4">
        <p className="text-xs text-slate-500">ChamaTec © 2026</p>
      </div>
    </aside>
  );
}
