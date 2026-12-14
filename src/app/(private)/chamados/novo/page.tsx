import { Suspense } from "react";

import { requireRole } from "@/lib/session";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormChamado } from "@/components/chamados/form-chamado";

export default function NovoChamadoPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-slate-500">Carregando...</div>}
    >
      <NovoChamadoContent />
    </Suspense>
  );
}

async function NovoChamadoContent() {
  // Técnicos apenas atendem chamados; não abrem novos.
  await requireRole(["ADMIN", "REQUESTER"]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Novo chamado</h1>
        <p className="mt-1 text-sm text-slate-500">
          Descreva o problema para que a equipe técnica possa ajudar.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dados do chamado</CardTitle>
          <CardDescription>
            Todos os campos são obrigatórios.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FormChamado />
        </CardContent>
      </Card>
    </div>
  );
}
