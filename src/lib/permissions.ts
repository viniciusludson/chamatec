import type { Prisma } from "@/generated/prisma/client";

import type { CurrentUser } from "@/lib/session";

// Estrutura mínima de um chamado para decidir permissões.
export interface TicketAccess {
  status: string;
  requesterId: string;
  technicianId: string | null;
}

// Filtro Prisma que garante que cada perfil só enxergue o que pode:
// - ADMIN: todos os chamados
// - TECHNICIAN: apenas os chamados sob sua responsabilidade
// - REQUESTER: apenas os chamados que ele mesmo abriu
export function ticketScope(user: CurrentUser): Prisma.TicketWhereInput {
  switch (user.role) {
    case "ADMIN":
      return {};
    case "TECHNICIAN":
      return { technicianId: user.id };
    default:
      return { requesterId: user.id };
  }
}

// Editar título, descrição e prioridade.
export function canEditTicket(user: CurrentUser, ticket: TicketAccess) {
  if (user.role === "ADMIN") return true;

  return (
    user.role === "REQUESTER" &&
    ticket.requesterId === user.id &&
    ticket.status === "OPEN"
  );
}

// Excluir o chamado.
export function canDeleteTicket(user: CurrentUser, ticket: TicketAccess) {
  return canEditTicket(user, ticket);
}

// Atualizar andamento (status e observações do técnico).
export function canUpdateProgress(user: CurrentUser, ticket: TicketAccess) {
  if (user.role === "ADMIN") return true;

  return user.role === "TECHNICIAN" && ticket.technicianId === user.id;
}

// Atribuir um técnico ao chamado.
export function canAssignTechnician(user: CurrentUser) {
  return user.role === "ADMIN";
}
