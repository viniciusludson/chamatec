import { Suspense } from "react";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ticketScope } from "@/lib/permissions";
import {
  PRIORITIES,
  PRIORITY_LABEL,
  STATUSES,
  STATUS_LABEL,
  formatDate,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/chamados";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PriorityBadge, StatusBadge } from "@/components/chamados/badges";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Carregando dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

const BARRA_STATUS: Record<TicketStatus, string> = {
  OPEN: "bg-blue-500",
  IN_PROGRESS: "bg-amber-500",
  DONE: "bg-green-500",
};

const BARRA_PRIORIDADE: Record<TicketPriority, string> = {
  LOW: "bg-slate-400",
  MEDIUM: "bg-yellow-500",
  HIGH: "bg-red-500",
};

const DESCRICAO_ESCOPO = {
  ADMIN: "Visão geral de todos os chamados do sistema.",
  TECHNICIAN: "Resumo dos chamados sob a sua responsabilidade.",
  REQUESTER: "Resumo dos chamados que você abriu.",
} as const;

async function DashboardContent() {
  const usuario = await requireUser();
  const escopo = ticketScope(usuario);

  const [porStatus, porPrioridade, recentes, semTecnico] = await Promise.all([
    prisma.ticket.groupBy({
      by: ["status"],
      where: escopo,
      _count: { _all: true },
    }),

    prisma.ticket.groupBy({
      by: ["priority"],
      where: { ...escopo, status: { not: "DONE" } },
      _count: { _all: true },
    }),

    prisma.ticket.findMany({
      where: escopo,
      include: {
        requester: { select: { name: true } },
        technician: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),

    usuario.role === "ADMIN"
      ? prisma.ticket.count({
          where: { technicianId: null, status: { not: "DONE" } },
        })
      : Promise.resolve(null),
  ]);

  const contagemStatus = Object.fromEntries(
    STATUSES.map((status) => [
      status,
      porStatus.find((item) => item.status === status)?._count._all ?? 0,
    ]),
  ) as Record<TicketStatus, number>;

  const contagemPrioridade = Object.fromEntries(
    PRIORITIES.map((prioridade) => [
      prioridade,
      porPrioridade.find((item) => item.priority === prioridade)?._count
        ._all ?? 0,
    ]),
  ) as Record<TicketPriority, number>;

  const total = STATUSES.reduce((soma, s) => soma + contagemStatus[s], 0);
  const pendentes = contagemStatus.OPEN + contagemStatus.IN_PROGRESS;

  const indicadores = [
    {
      titulo: "Total de chamados",
      valor: total,
      descricao: "Chamados visíveis para você",
    },
    {
      titulo: "Abertos",
      valor: contagemStatus.OPEN,
      descricao: "Aguardando atendimento",
      destaque: "text-blue-600",
    },
    {
      titulo: "Em andamento",
      valor: contagemStatus.IN_PROGRESS,
      descricao: "Sendo atendidos por um técnico",
      destaque: "text-amber-600",
    },
    {
      titulo: "Concluídos",
      valor: contagemStatus.DONE,
      descricao: "Chamados resolvidos",
      destaque: "text-green-600",
    },
    {
      titulo: "Prioridade alta",
      valor: contagemPrioridade.HIGH,
      descricao: "Chamados urgentes ainda pendentes",
      destaque: "text-red-600",
    },
    ...(semTecnico !== null
      ? [
          {
            titulo: "Sem técnico",
            valor: semTecnico,
            descricao: "Pendentes sem responsável atribuído",
            destaque: "text-red-600",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>

          <p className="mt-1 text-sm text-slate-500">
            Olá, {usuario.name.split(" ")[0]}! {DESCRICAO_ESCOPO[usuario.role]}
          </p>
        </div>

        {usuario.role !== "TECHNICIAN" && (
          <Button asChild>
            <Link href="/chamados/novo">Novo chamado</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {indicadores.map((indicador) => (
          <Card key={indicador.titulo}>
            <CardHeader>
              <CardDescription>{indicador.titulo}</CardDescription>
              <CardTitle
                className={`text-3xl font-bold ${
                  indicador.destaque ?? "text-slate-900"
                }`}
              >
                {indicador.valor}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-xs text-muted-foreground">
                {indicador.descricao}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chamados por status</CardTitle>
            <CardDescription>Distribuição do total de chamados.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {STATUSES.map((status) => (
              <Barra
                key={status}
                rotulo={STATUS_LABEL[status]}
                valor={contagemStatus[status]}
                total={total}
                cor={BARRA_STATUS[status]}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pendentes por prioridade</CardTitle>
            <CardDescription>
              {pendentes} chamado(s) aberto(s) ou em andamento.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {PRIORITIES.map((prioridade) => (
              <Barra
                key={prioridade}
                rotulo={PRIORITY_LABEL[prioridade]}
                valor={contagemPrioridade[prioridade]}
                total={pendentes}
                cor={BARRA_PRIORIDADE[prioridade]}
              />
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chamados recentes</CardTitle>
          <CardDescription>Os últimos 5 chamados registrados.</CardDescription>
        </CardHeader>

        <CardContent>
          {recentes.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              Nenhum chamado encontrado.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Prioridade</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Técnico</TableHead>
                    <TableHead>Data</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {recentes.map((chamado) => (
                    <TableRow key={chamado.id}>
                      <TableCell className="font-medium text-slate-800">
                        <Link
                          href={`/chamados/${chamado.id}`}
                          className="hover:underline"
                        >
                          {chamado.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={chamado.status} />
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={chamado.priority} />
                      </TableCell>
                      <TableCell>{chamado.requester.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {chamado.technician?.name ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(chamado.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface BarraProps {
  rotulo: string;
  valor: number;
  total: number;
  cor: string;
}

function Barra({ rotulo, valor, total, cor }: BarraProps) {
  const percentual = total > 0 ? Math.round((valor / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-slate-700">{rotulo}</span>
        <span className="text-muted-foreground">
          {valor} ({percentual}%)
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${cor}`}
          style={{ width: `${percentual}%` }}
        />
      </div>
    </div>
  );
}
