"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateTicketProgress } from "@/actions/ticket";
import { STATUSES, STATUS_LABEL, type TicketStatus } from "@/lib/chamados";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AtualizarAndamentoProps {
  ticketId: string;
  statusAtual: TicketStatus;
  observacoesAtuais: string | null;
}

export function AtualizarAndamento({
  ticketId,
  statusAtual,
  observacoesAtuais,
}: AtualizarAndamentoProps) {
  const router = useRouter();

  const [status, setStatus] = useState<string>(statusAtual);
  const [notas, setNotas] = useState(observacoesAtuais ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const result = await updateTicketProgress(ticketId, {
        status,
        technicianNotes: notas,
      });

      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Ocorreu um erro ao atualizar o andamento.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Status</Label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecione o status" />
          </SelectTrigger>

          <SelectContent>
            {STATUSES.map((item) => (
              <SelectItem key={item} value={item}>
                {STATUS_LABEL[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notas">Observações do técnico</Label>
        <Textarea
          id="notas"
          value={notas}
          onChange={(event) => setNotas(event.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Descreva o que foi feito ou o que falta fazer."
        />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Salvando..." : "Atualizar andamento"}
      </Button>
    </form>
  );
}
