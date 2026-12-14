"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import {
  canAssignTechnician,
  canDeleteTicket,
  canEditTicket,
  canUpdateProgress,
} from "@/lib/permissions";
import { isPriority, isStatus } from "@/lib/chamados";
import type { ActionResult } from "@/lib/validacao";

interface TicketData {
  title: string;
  description: string;
  priority: string;
  technicianId?: string;
}

interface ProgressData {
  status: string;
  technicianNotes: string;
}

const MENSAGEM_NAO_ENCONTRADO = "Chamado não encontrado.";

function validarDadosChamado(data: TicketData) {
  if (
    !data ||
    typeof data.title !== "string" ||
    typeof data.description !== "string"
  ) {
    return { erro: "Informe os dados do chamado corretamente." };
  }

  const title = data.title.trim();
  const description = data.description.trim();

  if (title.length < 3) {
    return { erro: "O título deve ter pelo menos 3 caracteres." };
  }

  if (title.length > 120) {
    return { erro: "O título deve ter no máximo 120 caracteres." };
  }

  if (description.length < 10) {
    return { erro: "A descrição deve ter pelo menos 10 caracteres." };
  }

  if (!isPriority(data.priority)) {
    return { erro: "Selecione uma prioridade válida." };
  }

  return { title, description, priority: data.priority };
}

function revalidarChamados(ticketId?: string) {
  revalidatePath("/chamados");
  revalidatePath("/dashboard");

  if (ticketId) {
    revalidatePath(`/chamados/${ticketId}`);
  }
}

export async function createTicket(
  data: TicketData,
): Promise<ActionResult & { ticketId?: string }> {
  const usuario = await getCurrentUser();

  if (!usuario) {
    return { success: false, message: "Você precisa estar logado." };
  }

  if (usuario.role === "TECHNICIAN") {
    return {
      success: false,
      message: "Técnicos não podem abrir chamados.",
    };
  }

  const dados = validarDadosChamado(data);

  if ("erro" in dados) {
    return { success: false, message: dados.erro as string };
  }

  try {
    const chamado = await prisma.ticket.create({
      data: {
        title: dados.title,
        description: dados.description,
        priority: dados.priority,
        requesterId: usuario.id,
      },
    });

    revalidarChamados();

    return {
      success: true,
      message: "Chamado aberto com sucesso!",
      ticketId: chamado.id,
    };
  } catch {
    return { success: false, message: "Não foi possível abrir o chamado." };
  }
}

export async function updateTicket(
  ticketId: string,
  data: TicketData,
): Promise<ActionResult> {
  const usuario = await getCurrentUser();

  if (!usuario) {
    return { success: false, message: "Você precisa estar logado." };
  }

  if (typeof ticketId !== "string" || !ticketId.trim()) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  const chamado = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      status: true,
      requesterId: true,
      technicianId: true,
    },
  });

  if (!chamado) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  if (!canEditTicket(usuario, chamado)) {
    return {
      success: false,
      message: "Você não tem permissão para editar este chamado.",
    };
  }

  const dados = validarDadosChamado(data);

  if ("erro" in dados) {
    return { success: false, message: dados.erro as string };
  }

  // Somente o administrador pode atribuir (ou remover) o técnico responsável.
  let technicianId: string | null | undefined = undefined;

  if (canAssignTechnician(usuario) && data.technicianId !== undefined) {
    if (!data.technicianId) {
      technicianId = null;
    } else {
      const tecnico = await prisma.user.findFirst({
        where: { id: data.technicianId, role: "TECHNICIAN" },
        select: { id: true },
      });

      if (!tecnico) {
        return { success: false, message: "Técnico inválido." };
      }

      technicianId = tecnico.id;
    }
  }

  try {
    await prisma.ticket.update({
      where: { id: chamado.id },
      data: {
        title: dados.title,
        description: dados.description,
        priority: dados.priority,
        ...(technicianId !== undefined ? { technicianId } : {}),
      },
    });

    revalidarChamados(chamado.id);

    return { success: true, message: "Chamado atualizado com sucesso!" };
  } catch {
    return {
      success: false,
      message: "Não foi possível atualizar o chamado.",
    };
  }
}

export async function updateTicketProgress(
  ticketId: string,
  data: ProgressData,
): Promise<ActionResult> {
  const usuario = await getCurrentUser();

  if (!usuario) {
    return { success: false, message: "Você precisa estar logado." };
  }

  if (typeof ticketId !== "string" || !ticketId.trim()) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  if (
    !data ||
    !isStatus(data.status) ||
    typeof data.technicianNotes !== "string"
  ) {
    return { success: false, message: "Informe os dados corretamente." };
  }

  const chamado = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      status: true,
      requesterId: true,
      technicianId: true,
    },
  });

  if (!chamado) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  if (!canUpdateProgress(usuario, chamado)) {
    return {
      success: false,
      message: "Você não tem permissão para atualizar este chamado.",
    };
  }

  const notas = data.technicianNotes.trim();

  if (notas.length > 2000) {
    return {
      success: false,
      message: "As observações devem ter no máximo 2000 caracteres.",
    };
  }

  try {
    await prisma.ticket.update({
      where: { id: chamado.id },
      data: {
        status: data.status,
        technicianNotes: notas || null,
        closedAt: data.status === "DONE" ? new Date() : null,
      },
    });

    revalidarChamados(chamado.id);

    return { success: true, message: "Andamento atualizado com sucesso!" };
  } catch {
    return {
      success: false,
      message: "Não foi possível atualizar o andamento.",
    };
  }
}

export async function deleteTicket(ticketId: string): Promise<ActionResult> {
  const usuario = await getCurrentUser();

  if (!usuario) {
    return { success: false, message: "Você precisa estar logado." };
  }

  if (typeof ticketId !== "string" || !ticketId.trim()) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  const chamado = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      status: true,
      requesterId: true,
      technicianId: true,
    },
  });

  if (!chamado) {
    return { success: false, message: MENSAGEM_NAO_ENCONTRADO };
  }

  if (!canDeleteTicket(usuario, chamado)) {
    return {
      success: false,
      message: "Você não tem permissão para excluir este chamado.",
    };
  }

  try {
    await prisma.ticket.delete({ where: { id: chamado.id } });

    revalidarChamados();

    return { success: true, message: "Chamado excluído com sucesso!" };
  } catch {
    return { success: false, message: "Não foi possível excluir o chamado." };
  }
}
