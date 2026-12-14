"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { isRole } from "@/lib/chamados";
import { EMAIL_REGEX, type ActionResult } from "@/lib/validacao";

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: string;
}

async function getAdmin() {
  const usuario = await getCurrentUser();

  if (!usuario) {
    return { error: "Você precisa estar logado." } as const;
  }

  if (usuario.role !== "ADMIN") {
    return {
      error: "Apenas administradores podem gerenciar usuários.",
    } as const;
  }

  return { admin: usuario } as const;
}

export async function createUser(data: CreateUserData): Promise<ActionResult> {
  const acesso = await getAdmin();

  if ("error" in acesso) {
    return { success: false, message: acesso.error };
  }

  if (
    !data ||
    typeof data.name !== "string" ||
    typeof data.email !== "string" ||
    typeof data.password !== "string" ||
    !isRole(data.role)
  ) {
    return { success: false, message: "Informe os dados corretamente." };
  }

  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();

  if (name.length < 2) {
    return {
      success: false,
      message: "O nome deve ter pelo menos 2 caracteres.",
    };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { success: false, message: "Informe um e-mail válido." };
  }

  if (data.password.length < 8) {
    return {
      success: false,
      message: "A senha deve ter pelo menos 8 caracteres.",
    };
  }

  const existente = await prisma.user.findUnique({ where: { email } });

  if (existente) {
    return {
      success: false,
      message: "Já existe uma conta cadastrada com esse e-mail.",
    };
  }

  let novoUsuarioId: string | null = null;

  try {
    // O Better Auth cria o usuário e a senha (com hash) normalmente.
    const resultado = await auth.api.signUpEmail({
      body: { name, email, password: data.password },
    });

    novoUsuarioId = resultado.user.id;

    await prisma.user.update({
      where: { id: novoUsuarioId },
      data: { role: data.role },
    });

    revalidatePath("/usuarios");

    return { success: true, message: "Usuário cadastrado com sucesso!" };
  } catch {
    if (novoUsuarioId) {
      await prisma.user
        .delete({ where: { id: novoUsuarioId } })
        .catch(() => undefined);
    }

    return { success: false, message: "Não foi possível cadastrar o usuário." };
  }
}

export async function updateUserRole(
  userId: string,
  role: string,
): Promise<ActionResult> {
  const acesso = await getAdmin();

  if ("error" in acesso) {
    return { success: false, message: acesso.error };
  }

  if (typeof userId !== "string" || !userId.trim() || !isRole(role)) {
    return { success: false, message: "Dados inválidos." };
  }

  if (userId === acesso.admin.id) {
    return {
      success: false,
      message: "Você não pode alterar o seu próprio perfil.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { role } });

      // Quem deixa de ser técnico perde a responsabilidade pelos chamados.
      if (role !== "TECHNICIAN") {
        await tx.ticket.updateMany({
          where: { technicianId: userId },
          data: { technicianId: null },
        });
      }
    });

    revalidatePath("/usuarios");
    revalidatePath("/chamados");
    revalidatePath("/dashboard");

    return { success: true, message: "Perfil atualizado com sucesso!" };
  } catch {
    return { success: false, message: "Não foi possível atualizar o perfil." };
  }
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  const acesso = await getAdmin();

  if ("error" in acesso) {
    return { success: false, message: acesso.error };
  }

  if (typeof userId !== "string" || !userId.trim()) {
    return { success: false, message: "Usuário inválido." };
  }

  if (userId === acesso.admin.id) {
    return {
      success: false,
      message: "Você não pode excluir a sua própria conta.",
    };
  }

  try {
    await prisma.user.delete({ where: { id: userId } });

    revalidatePath("/usuarios");
    revalidatePath("/chamados");
    revalidatePath("/dashboard");

    return { success: true, message: "Usuário excluído com sucesso!" };
  } catch {
    return { success: false, message: "Não foi possível excluir o usuário." };
  }
}
