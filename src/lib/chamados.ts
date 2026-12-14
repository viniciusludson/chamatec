// Constantes e tipos compartilhados entre servidor e cliente.
// Não importa nada do Prisma para poder ser usado em componentes "use client".

export type UserRole = "ADMIN" | "TECHNICIAN" | "REQUESTER";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

export const ROLES: UserRole[] = ["ADMIN", "TECHNICIAN", "REQUESTER"];
export const STATUSES: TicketStatus[] = ["OPEN", "IN_PROGRESS", "DONE"];
export const PRIORITIES: TicketPriority[] = ["LOW", "MEDIUM", "HIGH"];

export const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Administrador",
  TECHNICIAN: "Técnico",
  REQUESTER: "Solicitante",
};

export const STATUS_LABEL: Record<TicketStatus, string> = {
  OPEN: "Aberto",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluído",
};

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};

export const STATUS_CLASS: Record<TicketStatus, string> = {
  OPEN: "border-blue-200 bg-blue-50 text-blue-700",
  IN_PROGRESS: "border-amber-200 bg-amber-50 text-amber-700",
  DONE: "border-green-200 bg-green-50 text-green-700",
};

export const PRIORITY_CLASS: Record<TicketPriority, string> = {
  LOW: "border-slate-200 bg-slate-50 text-slate-600",
  MEDIUM: "border-yellow-200 bg-yellow-50 text-yellow-700",
  HIGH: "border-red-200 bg-red-50 text-red-700",
};

export function isStatus(value: unknown): value is TicketStatus {
  return typeof value === "string" && STATUSES.includes(value as TicketStatus);
}

export function isPriority(value: unknown): value is TicketPriority {
  return (
    typeof value === "string" && PRIORITIES.includes(value as TicketPriority)
  );
}

export function isRole(value: unknown): value is UserRole {
  return typeof value === "string" && ROLES.includes(value as UserRole);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("pt-BR");
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
