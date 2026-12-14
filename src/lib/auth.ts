import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },

  databaseHooks: {
    user: {
      create: {
        // A primeira conta criada no sistema vira ADMINISTRADOR, assim não é
        // preciso usar o terminal para ter o primeiro acesso. As demais contas
        // entram como SOLICITANTE (padrão do banco) e só um administrador
        // consegue alterar perfis.
        after: async (user) => {
          const total = await prisma.user.count();

          if (total === 1) {
            await prisma.user.update({
              where: { id: user.id },
              data: { role: "ADMIN" },
            });
          }
        },
      },
    },
  },
});
