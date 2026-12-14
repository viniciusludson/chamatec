import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  canAssignTechnician,
  canEditTicket,
  ticketScope,
} from "@/lib/permissions";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormChamado } from "@/components/chamados/form-chamado";

interface EditarChamadoPageProps {
  params: Promise<{ id: string }>;
}

export default function EditarChamadoPage({ params }: EditarChamadoPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Carregando chamado...</div>
      }
    >
      <EditarChamadoContent params={params} />
    </Suspense>
  );
}

async function EditarChamadoContent({ params }: EditarChamadoPageProps) {
  const { id } = await params;
  const usuario = await requireUser();

  const chamado = await prisma.ticket.findFirst({
    where: { id, ...ticketScope(usuario) },
  });

  if (!chamado) {
    notFound();
  }

  if (!canEditTicket(usuario, chamado)) {
    redirect(`/chamados/${chamado.id}`);
  }

  const tecnicos = canAssignTechnician(usuario)
    ? await prisma.user.findMany({
        where: { role: "TECHNICIAN" },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      })
    : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Editar chamado</h1>
        <p className="mt-1 text-sm text-slate-500">
          Atualize as informações do chamado.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do chamado</CardTitle>
          <CardDescription>
            {tecnicos
              ? "Como administrador, você também pode atribuir um técnico."
              : "Chamados em atendimento não podem mais ser editados."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FormChamado
            tecnicos={tecnicos}
            chamado={{
              id: chamado.id,
              title: chamado.title,
              description: chamado.description,
              priority: chamado.priority,
              technicianId: chamado.technicianId,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
