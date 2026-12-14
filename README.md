# ChamaTec

Sistema web para gerenciamento de chamados de suporte técnico.

## Como funciona

O sistema permite que usuários abram chamados para solicitar suporte técnico. Os técnicos podem visualizar e atender os chamados atribuídos a eles, enquanto os administradores gerenciam usuários, chamados e atribuições.

O sistema possui três tipos de perfil:

- **Solicitante:** abre e acompanha seus chamados.
- **Técnico:** atende os chamados atribuídos a ele.
- **Administrador:** gerencia usuários e todos os chamados.

## Tecnologias

- Next.js
- React e TypeScript
- Tailwind CSS
- Better Auth
- Prisma ORM
- PostgreSQL
- Docker

## Como executar o projeto

### 1.

```bash
git clone https://github.com/viniciusludson/chamatec.git
cd chamatec
```// Técnicos apenas atendem chamados; não abrem novos.

### 2. Instalar as dependências

```bash
bun install
```

### 3. Configurar o ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência.

Configure as variáveis necessárias:

```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/chamatec"
BETTER_AUTH_SECRET="SUA_CHAVE_SECRETA"
BETTER_AUTH_URL="http://localhost:3000"
```

### 4. Iniciar o banco de dados

```bash
docker run --name chamatec-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=SUA_SENHA -e POSTGRES_DB=chamatec -p 5432:5432 -d postgres:16-alpine
```

Caso o container já exista, utilize:

```bash
docker start chamatec-postgres
```

### 5. Configurar o banco de dados

```bash
bun run db:migrate
bun run db:generate
```

### 6. Executar o projeto

```bash
bun run dev
```

Acesse no navegador:

http://localhost:3000

DETALHE: A primeira conta cadastrada será definida automaticamente como administrador.
