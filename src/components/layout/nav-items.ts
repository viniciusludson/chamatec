import { LayoutDashboard, Ticket, Users, type LucideIcon } from "lucide-react";

import type { UserRole } from "@/lib/chamados";

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const todosOsPerfis: UserRole[] = ["ADMIN", "TECHNICIAN", "REQUESTER"];

export const navItems: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: todosOsPerfis,
  },
  {
    name: "Chamados",
    href: "/chamados",
    icon: Ticket,
    roles: todosOsPerfis,
  },
  {
    name: "Usuários",
    href: "/usuarios",
    icon: Users,
    roles: ["ADMIN"],
  },
];

export function getNavItems(role: UserRole) {
  return navItems.filter((item) => item.roles.includes(role));
}
