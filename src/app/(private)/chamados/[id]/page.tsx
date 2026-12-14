import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  canDeleteTicket,
  canEditTicket,
  canUpdateProgress,
  ticketScope,
} from "@/lib/permissions";
import { formatDateTime } from "@/lib/chamados";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/chamados/badges";
import { AtualizarAndamento } from "@/components/chamados/atualizar-andamento";
import { BotaoExcluirChamado } from "@/components/chamados/botao-excluir-chamado";

interface DetalhesChamadoPageProps {
  params: Promise<{ id: string }>;
}

export default function DetalhesChamadoPage({
  params,
}: DetalhesChamadoPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Carregando chamado...</div>
      }
    >
      <DetalhesChamadoContent params={params} />
    </Suspense>
  );
}

async function DetalhesChamadoContent({ params }: DetalhesChamadoPageProps) {
  const { id } = await params;
  const usuario = await requireUser();

  // O escopo impede que um perfil abra chamados de outras pessoas pela URL.
  const chamado = await prisma.ticket.findFirst({
    where: { id, ...ticketScope(usuario) },
    include: {
      requester: { select: { name: true, email: true } },
      technician: { select: { name: true, email: true } },
    },
  });

  if (!chamado) {
    notFound();
  }

  const podeEditar = canEditTicket(usuario, chamado);
  const podeExcluir = canDeleteTicket(usuario, chamado);
  const podeAtualizar = canUpdateProgress(usuario, chamado);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            href="/chamados"
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            ← Voltar para chamados
          </Link>

          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            {chamado.title}
          </h1>

          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={chamado.status} />
            <PriorityBadge priority={chamado.priority} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {podeEditar && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/chamados/${chamado.id}/editar`}>Editar</Link>
            </Button>
          )}

          {podeExcluir && (
            <BotaoExcluirChamado
              ticketId={chamado.id}
              title={chamado.title}
              redirectTo="/chamados"
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Descrição</CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {chamado.description}
            </p>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Observações do técnico
              </h3>

              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                {chamado.technicianNotes ?? (
                  <span className="text-muted-foreground">
                    Nenhuma observação registrada.
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações</CardTitle>
          </CardHeader>

          <CardContent>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Solicitante</dt>
                <dd className="font-medium text-slate-800">
                  {chamado.requester.name}
                </dd>
                <dd className="text-xs text-muted-foreground">
                  {chamado.requester.email}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Técnico responsável</dt>
                <dd className="font-medium text-slate-800">
                  {chamado.technician?.name ?? "Não atribuído"}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Aberto em</dt>
                <dd className="font-medium text-slate-800">
                  {formatDateTime(chamado.createdAt)}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Última atualização</dt>
                <dd className="font-medium text-slate-800">
                  {formatDateTime(chamado.updatedAt)}
                </dd>
              </div>

              {chamado.closedAt && (
                <div>
                  <dt className="text-muted-foreground">Concluído em</dt>
                  <dd className="font-medium text-slate-800">
                    {formatDateTime(chamado.closedAt)}
                  </dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      </div>

      {podeAtualizar && (
        <Card>
          <CardHeader>
            <CardTitle>Atualizar andamento</CardTitle>
            <CardDescription>
              Altere o status e registre observações sobre o atendimento.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <AtualizarAndamento
              ticketId={chamado.id}
              statusAtual={chamado.status}
              observacoesAtuais={chamado.technicianNotes}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
