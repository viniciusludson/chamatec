import { Suspense } from "react";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  canDeleteTicket,
  canEditTicket,
  ticketScope,
} from "@/lib/permissions";
import { formatDate, isPriority, isStatus } from "@/lib/chamados";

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
import { BotaoExcluirChamado } from "@/components/chamados/botao-excluir-chamado";
import { FiltrosChamados } from "@/components/chamados/filtros-chamados";
import { Paginacao } from "@/components/chamados/paginacao";

interface ChamadosPageProps {
  searchParams: Promise<{
    busca?: string;
    status?: string;
    prioridade?: string;
    pagina?: string;
  }>;
}

const POR_PAGINA = 10;

export default function ChamadosPage({ searchParams }: ChamadosPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Carregando chamados...
        </div>
      }
    >
      <ChamadosContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ChamadosContent({ searchParams }: ChamadosPageProps) {
  const usuario = await requireUser();
  const parametros = await searchParams;

  const busca = parametros.busca?.trim() ?? "";
  const status = isStatus(parametros.status) ? parametros.status : undefined;
  const prioridade = isPriority(parametros.prioridade)
    ? parametros.prioridade
    : undefined;

  const paginaSolicitada = Number(parametros.pagina);
  const paginaValida =
    Number.isInteger(paginaSolicitada) && paginaSolicitada > 0
      ? paginaSolicitada
      : 1;

  // O escopo do perfil sempre é aplicado; os filtros só restringem mais.
  const where = {
    ...ticketScope(usuario),
    ...(busca ? { title: { contains: busca, mode: "insensitive" as const } } : {}),
    ...(status ? { status } : {}),
    ...(prioridade ? { priority: prioridade } : {}),
  };

  const total = await prisma.ticket.count({ where });
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const paginaAtual = Math.min(paginaValida, totalPaginas);

  const chamados = await prisma.ticket.findMany({
    where,
    include: {
      requester: { select: { name: true } },
      technician: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    skip: (paginaAtual - 1) * POR_PAGINA,
    take: POR_PAGINA,
  });

  const temFiltro = Boolean(busca || status || prioridade);
  const podeAbrir = usuario.role !== "TECHNICIAN";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chamados</h1>
          <p className="mt-1 text-sm text-slate-500">
            {usuario.role === "ADMIN" && "Gerencie todos os chamados de suporte."}
            {usuario.role === "TECHNICIAN" &&
              "Chamados sob a sua responsabilidade."}
            {usuario.role === "REQUESTER" &&
              "Acompanhe os chamados que você abriu."}
          </p>
        </div>

        {podeAbrir && (
          <Button asChild>
            <Link href="/chamados/novo">Novo chamado</Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de chamados</CardTitle>
          <CardDescription>
            {total} chamado(s) encontrado(s).
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <FiltrosChamados />

          {chamados.length > 0 ? (
            <>
              <div className="w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Título</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Prioridade</TableHead>
                      <TableHead>Solicitante</TableHead>
                      <TableHead>Técnico</TableHead>
                      <TableHead>Aberto em</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {chamados.map((chamado) => (
                      <TableRow key={chamado.id}>
                        <TableCell className="max-w-64 truncate font-medium text-slate-800">
                          {chamado.title}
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
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/chamados/${chamado.id}`}>
                                Ver detalhes
                              </Link>
                            </Button>

                            {canEditTicket(usuario, chamado) && (
                              <Button asChild variant="outline" size="sm">
                                <Link href={`/chamados/${chamado.id}/editar`}>
                                  Editar
                                </Link>
                              </Button>
                            )}

                            {canDeleteTicket(usuario, chamado) && (
                              <BotaoExcluirChamado
                                ticketId={chamado.id}
                                title={chamado.title}
                              />
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Paginacao
                pathname="/chamados"
                paginaAtual={paginaAtual}
                totalPaginas={totalPaginas}
                params={{
                  busca: busca || undefined,
                  status,
                  prioridade,
                }}
              />
            </>
          ) : (
            <div className="py-8 text-center">
              <p className="font-medium text-slate-700">
                Nenhum chamado encontrado.
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                {temFiltro
                  ? "Tente alterar ou limpar os filtros."
                  : podeAbrir
                    ? "Abra um novo chamado para começar."
                    : "Ainda não há chamados atribuídos a você."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
