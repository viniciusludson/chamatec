import { Badge } from "@/components/ui/badge";
import {
  PRIORITY_CLASS,
  PRIORITY_LABEL,
  ROLE_LABEL,
  STATUS_CLASS,
  STATUS_LABEL,
  type TicketPriority,
  type TicketStatus,
  type UserRole,
} from "@/lib/chamados";

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASS[status]}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <Badge variant="outline" className={PRIORITY_CLASS[priority]}>
      {PRIORITY_LABEL[priority]}
    </Badge>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return <Badge variant="secondary">{ROLE_LABEL[role]}</Badge>;
}
