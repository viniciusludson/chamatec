import { Suspense } from "react";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/chamados";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FormUsuario } from "@/components/usuarios/form-usuario";
import { SeletorPerfil } from "@/components/usuarios/seletor-perfil";
import { BotaoExcluirUsuario } from "@/components/usuarios/botao-excluir-usuario";

export default function UsuariosPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">Carregando usuários...</div>
      }
    >
      <UsuariosContent />
    </Suspense>
  );
}

async function UsuariosContent() {
  const admin = await requireRole(["ADMIN"]);

  const usuarios = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cadastre usuários e defina o perfil de acesso de cada um.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Novo usuário</CardTitle>
          <CardDescription>
            Crie contas de técnicos, administradores ou solicitantes.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <FormUsuario />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usuários cadastrados</CardTitle>
          <CardDescription>{usuarios.length} usuário(s).</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {usuarios.map((usuario) => {
                  const ehVoce = usuario.id === admin.id;

                  return (
                    <TableRow key={usuario.id}>
                      <TableCell className="font-medium text-slate-800">
                        {usuario.name}
                        {ehVoce && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            (você)
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {usuario.email}
                      </TableCell>
                      <TableCell>
                        <SeletorPerfil
                          userId={usuario.id}
                          perfilAtual={usuario.role}
                          disabled={ehVoce}
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(usuario.createdAt)}
                      </TableCell>
                      <TableCell>
                        <BotaoExcluirUsuario
                          userId={usuario.id}
                          userName={usuario.name}
                          disabled={ehVoce}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
