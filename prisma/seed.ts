// Popula o banco com usuários de demonstração (um de cada perfil) e alguns chamados.
// Executar com: bun run seed
import "dotenv/config";
import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const SENHA_PADRAO = "senha12345";

const usuarios = [
  { name: "Administrador", email: "admin@chamatec.com", role: "ADMIN" },
  { name: "Carlos Técnico", email: "tecnico@chamatec.com", role: "TECHNICIAN" },
  { name: "Ana Solicitante", email: "solicitante@chamatec.com", role: "REQUESTER" },
] as const;

async function criarUsuario(dados: (typeof usuarios)[number]) {
  const existente = await prisma.user.findUnique({
    where: { email: dados.email },
  });

  if (existente) {
    return existente;
  }

  const id = randomUUID();

  return prisma.user.create({
    data: {
      id,
      name: dados.name,
      email: dados.email,
      emailVerified: true,
      role: dados.role,
      accounts: {
        create: {
          id: randomUUID(),
          accountId: id,
          providerId: "credential",
          password: await hashPassword(SENHA_PADRAO),
        },
      },
    },
  });
}

async function main() {
  const [, tecnico, solicitante] = await Promise.all(
    usuarios.map((usuario) => criarUsuario(usuario)),
  );

  const jaTemChamados = await prisma.ticket.count();

  if (jaTemChamados === 0) {
    await prisma.ticket.createMany({
      data: [
        {
          title: "Computador não liga",
          description:
            "O computador da sala 3 não liga desde ontem. A luz da fonte acende, mas o monitor fica sem sinal.",
          status: "OPEN",
          priority: "HIGH",
          requesterId: solicitante.id,
        },
        {
          title: "Instalar editor de código",
          description:
            "Preciso do Visual Studio Code instalado no computador do laboratório.",
          status: "IN_PROGRESS",
          priority: "MEDIUM",
          requesterId: solicitante.id,
          technicianId: tecnico.id,
          technicianNotes: "Aguardando liberação de acesso de administrador.",
        },
        {
          title: "Sem acesso ao Wi-Fi",
          description:
            "Meu notebook não conecta na rede Wi-Fi da instituição desde segunda-feira.",
          status: "DONE",
          priority: "LOW",
          requesterId: solicitante.id,
          technicianId: tecnico.id,
          technicianNotes: "Senha da rede redefinida e dispositivo cadastrado.",
          closedAt: new Date(),
        },
      ],
    });
  }

  console.log("Seed concluído. Usuários de demonstração (senha: %s):", SENHA_PADRAO);
  for (const usuario of usuarios) {
    console.log(` - ${usuario.role.padEnd(10)} ${usuario.email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
