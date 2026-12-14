import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/lib/chamados";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Busca o usuário logado (sessão do Better Auth + perfil salvo no banco).
// O perfil sempre vem do banco, nunca do cliente.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const usuario = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true },
  });

  return usuario;
});

// Para páginas: redireciona para o login se não houver sessão.
export async function requireUser(): Promise<CurrentUser> {
  const usuario = await getCurrentUser();

  if (!usuario) {
    redirect("/login");
  }

  return usuario;
}

// Para páginas restritas a determinados perfis.
export async function requireRole(roles: UserRole[]): Promise<CurrentUser> {
  const usuario = await requireUser();

  if (!roles.includes(usuario.role)) {
    redirect("/dashboard");
  }

  return usuario;
}
