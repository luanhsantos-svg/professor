# Controle de Frequência e Tarefas por Turma

MVP completo em **Next.js + TypeScript + Tailwind + Prisma + NextAuth**, com foco em lançamento em lote por turma.

## Funcionalidades MVP

- Login com perfis `PROFESSOR` e `ADMIN`
- CRUD básico de turmas
- Cadastro/importação de alunos em lote (um por linha)
- Inativação de aluno (soft delete)
- Lançamento em lote de:
  - Frequência: `P` e `F`
  - Tarefas: `R`, `NR`, `F`
- Bloqueio de duplicidade por data/turma/tipo de registro
- Dashboard com comparativos semanal/mensal/bimestral
- Ranking de turmas + alunos destaque
- Interface responsiva e mobile-first

## Stack

- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Prisma ORM
- SQLite (dev)
- NextAuth (Credentials)
- Chart.js

## Setup

1. Instalar dependências:

```bash
npm install
```

2. Criar `.env` baseado no exemplo:

```bash
cp .env.example .env
```

3. Rodar migração + generate:

```bash
npx prisma migrate dev --name init
```

4. Popular banco com usuários de exemplo:

```bash
npm run prisma:seed
```

5. Subir aplicação:

```bash
npm run dev
```

## Usuários seed

- Admin: `admin@escola.com` / `admin123`
- Professor: `professor@escola.com` / `prof123`

## Estrutura

- `app/`: telas e APIs
- `prisma/`: schema e seed
- `lib/`: autenticação, sessão, prisma client, cálculo de período

## Próximos refinamentos

- Importação CSV real via upload
- Relatório completo por turma com filtros avançados
- Exportação PDF/CSV
- CRUD completo de professores e atribuição de turmas (admin)
- Edição de lançamentos existentes
