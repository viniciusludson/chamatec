import type { Prisma } from "@/generated/prisma/client";

import type { CurrentUser } from "@/lib/session";

// Estrutura mínima de um chamado para decidir permissões.
export interface TicketAccess {
  status: string;
  requesterId: string;
  technicianId: string | null;
}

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
export function canEditTicket(user: CurrentUser, ticket: TicketAccess) {
  if (user.role === "ADMIN") return true;

  return (
    user.role === "REQUESTER" &&
    ticket.requesterId === user.id &&
    ticket.status === "OPEN"
  );
}

export function canDeleteTicket(user: CurrentUser, ticket: TicketAccess) {
  return canEditTicket(user, ticket);
}

export function canUpdateProgress(user: CurrentUser, ticket: TicketAccess) {
  if (user.role === "ADMIN") return true;

  return user.role === "TECHNICIAN" && ticket.technicianId === user.id;
}

export function canAssignTechnician(user: CurrentUser) {
  return user.role === "ADMIN";
}
