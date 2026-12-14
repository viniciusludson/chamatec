# ChamaTec

Sistema web de **gerenciamento de chamados de suporte técnico**, desenvolvido como atividade avaliativa de Front-End do curso de Tecnologia em Sistemas para Internet (IFMA).

Solicitantes abrem chamados, técnicos atendem os que estão sob sua responsabilidade e administradores gerenciam chamados e usuários.

## Funcionalidades

- **Autenticação** com Better Auth: cadastro, login e logout.
- **Dashboard** com indicadores (total, abertos, em andamento, concluídos, prioridade alta), distribuição por status/prioridade e chamados recentes.
- **Chamados:** cadastro, listagem, edição, exclusão e visualização detalhada.
- **Status:** aberto, em andamento e concluído.
- **Filtros:** pesquisa por título, status e prioridade (com paginação).
- **Usuários:** cadastro, troca de perfil e exclusão (somente administrador).
- **Interface responsiva** com Tailwind CSS e shadcn/ui (menu lateral no desktop, menu em gaveta no celular).

## Perfis e permissões

| Ação | Solicitante | Técnico | Administrador |
| --- | :---: | :---: | :---: |
| Abrir chamado | ✅ | ❌ | ✅ |
| Ver chamados | só os seus | só os atribuídos a ele | todos |
| Editar título/descrição/prioridade | só os seus, enquanto **Aberto** | ❌ | todos |
| Excluir chamado | só os seus, enquanto **Aberto** | ❌ | todos |
| Alterar status e observações | ❌ | só os atribuídos a ele | todos |
| Atribuir técnico | ❌ | ❌ | ✅ |
| Gerenciar usuários | ❌ | ❌ | ✅ |

Todas as regras são verificadas **no servidor** (Server Actions e consultas filtradas por perfil em `src/lib/permissions.ts`), e não apenas escondendo botões na interface. A **primeira conta** cadastrada no sistema vira **Administrador** automaticamente. Todas as demais que se cadastram pela tela pública entram como **Solicitante**; apenas um administrador altera perfis.

## Tecnologias

Next.js (App Router) · React · TypeScript · Tailwind CSS · shadcn/ui · Better Auth · Prisma ORM · PostgreSQL · Bun · Docker

## Pré-requisitos

- [Bun](https://bun.sh/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

## Como executar

### 1. Clonar e instalar

```bash
git clone https://github.com/SEU_USUARIO/chamatec.git
cd chamatec
bun install
```

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz usando o `.env.example` como referência:

env

DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/chamatec"
BETTER_AUTH_SECRET="SUA_CHAVE_SECRETA"
BETTER_AUTH_URL="http://localhost:3000"


### 3. Subir o PostgreSQL

```bash
docker run --name chamatec-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=SUA_SENHA -e POSTGRES_DB=chamatec -p 5432:5432 -d postgres:16-alpine
```

Se o container já existir: `docker start chamatec-postgres`.

### 4. Criar as tabelas e gerar o Prisma Client

```bash
bunx prisma7 migrate dev --name init
bunx prisma7 generate
```

### 5. 

Você pode pular este passo: abra `/register`, crie a primeira conta (ela será Administrador) e depois crie técnicos e solicitantes pela tela de usuários


### 6. Executar

```bash
bun run dev
```

Acesse http://localhost:3000.
