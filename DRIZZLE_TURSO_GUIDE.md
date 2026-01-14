# Guia de Configuração: Drizzle + Turso

Este guia explica como o Drizzle ORM foi configurado com Turso neste projeto.

## 📁 Estrutura de Arquivos

```
/Users/daniel/apps/internal-apps/
├── drizzle.config.ts          # Configuração do Drizzle Kit
├── .env.local                 # Variáveis de ambiente (não commitado)
├── src/
│   ├── db/
│   │   ├── index.ts          # Cliente do banco de dados
│   │   ├── schema.ts         # Definição das tabelas
│   │   └── queries.ts        # Queries reutilizáveis
│   └── app/
│       └── api/
│           └── users/
│               └── route.ts  # Exemplo de API route
```

## 🔧 Arquivos de Configuração

### drizzle.config.ts
Define como o Drizzle Kit deve funcionar:
- **schema**: Localização dos schemas (`./src/db/schema.ts`)
- **out**: Pasta para migrations (`./drizzle`)
- **dialect**: Tipo de banco (`turso`)
- **dbCredentials**: URL e token do Turso

### src/db/index.ts
Cria e exporta o cliente do banco:
```typescript
import { db } from "@/db";
// Use `db` para fazer queries
```

### src/db/schema.ts
Define as tabelas usando Drizzle:
- Usa `sqliteTable` para criar tabelas
- Tipos: `integer`, `text`, etc.
- Constraints: `primaryKey`, `notNull`, `unique`, `references`

## 🚀 Comandos Disponíveis

### Desenvolvimento Rápido (Recomendado)
```bash
bun run db:push
```
Atualiza o banco diretamente com mudanças no schema. Ideal para desenvolvimento.

### Migrations (Produção)
```bash
# 1. Gerar migration
bun run db:generate

# 2. Aplicar migration
bun run db:migrate
```

### Drizzle Studio
```bash
bun run db:studio
```
Abre uma interface web para visualizar e editar dados.

## 💾 Como Usar o Banco de Dados

### 1. Importar o cliente
```typescript
import { db } from "@/db";
import { users, posts } from "@/db/schema";
```

### 2. SELECT (Buscar dados)
```typescript
// Todos os usuários
const allUsers = await db.select().from(users);

// Usuário específico
import { eq } from "drizzle-orm";
const user = await db.select()
  .from(users)
  .where(eq(users.id, 1));

// Com ordem
import { desc } from "drizzle-orm";
const recentPosts = await db.select()
  .from(posts)
  .orderBy(desc(posts.createdAt));
```

### 3. INSERT (Criar dados)
```typescript
// Criar um usuário
await db.insert(users).values({
  name: "João Silva",
  email: "joao@example.com",
});

// Criar e retornar o registro
const [newUser] = await db.insert(users).values({
  name: "Maria Santos",
  email: "maria@example.com",
}).returning();
```

### 4. UPDATE (Atualizar dados)
```typescript
import { eq } from "drizzle-orm";

await db.update(users)
  .set({ name: "Novo Nome" })
  .where(eq(users.id, 1));
```

### 5. DELETE (Remover dados)
```typescript
import { eq } from "drizzle-orm";

await db.delete(users)
  .where(eq(users.id, 1));
```

### 6. JOIN (Relacionamentos)
```typescript
// Posts com informação do usuário
const postsWithUsers = await db
  .select({
    post: posts,
    user: users,
  })
  .from(posts)
  .leftJoin(users, eq(posts.userId, users.id));
```

## 🔐 Variáveis de Ambiente

Adicione no `.env.local`:

```env
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=eyJ...seu_token...
```

⚠️ **Importante**: Nunca commite `.env.local` no Git!

## 📝 Criando Novas Tabelas

1. Edite `src/db/schema.ts`:
```typescript
export const newTable = sqliteTable("new_table", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  // ... mais campos
});
```

2. Aplique as mudanças:
```bash
bun run db:push
```

## 🌐 Usando em API Routes (Next.js)

```typescript
// src/app/api/exemplo/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET() {
  const allUsers = await db.select().from(users);
  return NextResponse.json({ users: allUsers });
}
```

## 🎯 Usando em Server Components

```typescript
// src/app/page.tsx
import { db } from "@/db";
import { users } from "@/db/schema";

export default async function Home() {
  const allUsers = await db.select().from(users);
  
  return (
    <div>
      <h1>Usuários</h1>
      <ul>
        {allUsers.map(user => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

## 📚 Recursos Úteis

- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [Turso Docs](https://docs.turso.tech/)
- [Drizzle + Turso Guide](https://orm.drizzle.team/docs/get-started-sqlite#turso)
- [Drizzle Queries](https://orm.drizzle.team/docs/rqb)

## ❓ Troubleshooting

### Erro: "Database not found"
- Verifique se o `TURSO_DATABASE_URL` está correto
- Certifique-se que o banco existe no Turso: `turso db list`

### Erro: "Authentication failed"
- Verifique se o `TURSO_AUTH_TOKEN` está correto
- Gere um novo token: `turso db tokens create nome-do-banco`

### Mudanças no schema não aparecem
- Execute: `bun run db:push` novamente
- Ou gere e aplique migration: `bun run db:generate && bun run db:migrate`

