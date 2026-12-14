"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createTicket, updateTicket } from "@/actions/ticket";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  type TicketPriority,
} from "@/lib/chamados";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SEM_TECNICO = "none";

interface ChamadoInicial {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  technicianId: string | null;
}

interface FormChamadoProps {
  chamado?: ChamadoInicial;
  // Presente apenas para administradores (único perfil que atribui técnico).
  tecnicos?: { id: string; name: string }[];
}

export function FormChamado({ chamado, tecnicos }: FormChamadoProps) {
  const router = useRouter();

  const [title, setTitle] = useState(chamado?.title ?? "");
  const [description, setDescription] = useState(chamado?.description ?? "");
  const [priority, setPriority] = useState<string>(
    chamado?.priority ?? "MEDIUM",
  );
  const [technicianId, setTechnicianId] = useState(
    chamado?.technicianId ?? SEM_TECNICO,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const dados = {
        title,
        description,
        priority,
        ...(tecnicos
          ? { technicianId: technicianId === SEM_TECNICO ? "" : technicianId }
          : {}),
      };

      const result = chamado
        ? await updateTicket(chamado.id, dados)
        : await createTicket(dados);

      if (!result.success) {
        setError(result.message);
        return;
      }

      toast.success(result.message);

      if (chamado) {
        router.push(`/chamados/${chamado.id}`);
      } else {
        const novoId = "ticketId" in result ? result.ticketId : undefined;
        router.push(novoId ? `/chamados/${novoId}` : "/chamados");
      }

      router.refresh();
    } catch {
      setError("Ocorreu um erro ao salvar o chamado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          minLength={3}
          maxLength={120}
          placeholder="Ex: Computador não liga"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
          minLength={10}
          rows={6}
          placeholder="Descreva o problema com o máximo de detalhes possível."
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Prioridade</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione a prioridade" />
            </SelectTrigger>

            <SelectContent>
              {PRIORITIES.map((item) => (
                <SelectItem key={item} value={item}>
                  {PRIORITY_LABEL[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {tecnicos && (
          <div className="space-y-2">
            <Label>Técnico responsável</Label>
            <Select value={technicianId} onValueChange={setTechnicianId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o técnico" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value={SEM_TECNICO}>Sem técnico</SelectItem>
                {tecnicos.map((tecnico) => (
                  <SelectItem key={tecnico.id} value={tecnico.id}>
                    {tecnico.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading
            ? "Salvando..."
            : chamado
              ? "Salvar alterações"
              : "Abrir chamado"}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
