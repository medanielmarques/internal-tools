# Resumo do App de Tarefas (Todoist)

## O Que Foi Criado

Criei um aplicativo completo de gerenciamento de tarefas estilo Todoist na rota `/todoapp` com todas as funcionalidades solicitadas.

## Recursos Principais

### ✨ Funcionalidades
- **Criar Tarefas**: Adicione tarefas com título, descrição, prioridade e data de vencimento
- **Marcar como Concluído**: Checkbox para marcar tarefas como completas
- **Excluir Tarefas**: Menu de contexto para deletar tarefas
- **Filtros**: Visualize todas as tarefas, apenas ativas ou apenas concluídas
- **Ordenação Dupla**: Ordene por data OU nome, em ordem crescente ou decrescente
- **Indicador de Atraso**: Tarefas vencidas são destacadas em vermelho
- **Níveis de Prioridade**: Baixa (verde), Média (amarela), Alta (vermelha)

### 🎨 Interface Moderna
- Design limpo e profissional com shadcn/ui
- Gradiente de fundo suave
- Cards responsivos
- Badges coloridos para prioridades
- Ícones do Lucide React
- Animações e transições suaves

## Estrutura de Arquivos

```
src/app/todoapp/
├── page.tsx                           # Página principal
└── _components/
    ├── AddTaskDialog.tsx              # Diálogo para adicionar tarefas
    ├── TaskItem.tsx                   # Card individual de tarefa
    ├── TaskList.tsx                   # Lista de tarefas
    └── SortingControls.tsx            # Controles de ordenação

src/app/api/tasks/
└── route.ts                           # API REST completa

src/db/
└── schema.ts                          # Schema do banco (tabela tasks)

src/lib/
└── utils.ts                           # Utilitários (função cn)
```

## Schema do Banco de Dados

Adicionei a tabela `tasks` no `src/db/schema.ts`:

```typescript
- id: integer (auto-increment)
- title: text (obrigatório)
- description: text (opcional)
- completed: boolean (padrão: false)
- priority: text (padrão: "medium")
- dueDate: timestamp (opcional)
- createdAt: timestamp (automático)
- updatedAt: timestamp (automático)
```

## Ordenação (Sorting)

A ordenação funciona com **dois campos independentes**:

1. **Campo de Ordenação**: 
   - Por Data de Vencimento
   - Por Nome (alfabético)

2. **Direção**:
   - Ascendente (crescente)
   - Descendente (decrescente)

As tarefas sem data de vencimento aparecem no final quando ordenadas por data.

## Próximos Passos

### 1. Instalar Componentes do shadcn/ui

Execute estes comandos na ordem:

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add checkbox
npx shadcn@latest add dialog
npx shadcn@latest add input
npx shadcn@latest add label
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add calendar
npx shadcn@latest add popover
npx shadcn@latest add dropdown-menu
npx shadcn@latest add tabs
npx shadcn@latest add badge
```

### 2. Instalar Dependências Adicionais

```bash
bun add date-fns lucide-react clsx tailwind-merge
```

### 3. Atualizar o Banco de Dados

```bash
# Gerar migração
bun run db:generate

# Aplicar no banco
bun run db:push
```

### 4. Acessar o App

```bash
# Iniciar o servidor de desenvolvimento
bun run dev

# Abrir no navegador
http://localhost:3000/todoapp
```

## API Endpoints

- `GET /api/tasks` - Buscar todas as tarefas
- `POST /api/tasks` - Criar nova tarefa
- `PATCH /api/tasks` - Atualizar tarefa existente
- `DELETE /api/tasks?id={id}` - Deletar tarefa

## Componentes Criados

### 1. **AddTaskDialog** (`_components/AddTaskDialog.tsx`)
- Dialog modal para criar novas tarefas
- Formulário com validação
- Campos: título, descrição, prioridade, data de vencimento
- Calendar picker integrado

### 2. **TaskItem** (`_components/TaskItem.tsx`)
- Card individual para cada tarefa
- Checkbox para marcar como concluído
- Badge colorido de prioridade
- Menu dropdown para ações
- Indicador visual de tarefas vencidas

### 3. **TaskList** (`_components/TaskList.tsx`)
- Container que renderiza a lista de tarefas
- Mensagem quando não há tarefas
- Mapeia e renderiza TaskItems

### 4. **SortingControls** (`_components/SortingControls.tsx`)
- Select para escolher campo de ordenação (data/nome)
- Botão para alternar direção (asc/desc)
- Feedback visual do estado atual

### 5. **Página Principal** (`page.tsx`)
- Componente client-side que orquestra tudo
- Gerencia estado (tasks, loading, sorting, filters)
- Tabs para filtrar por status (all/active/completed)
- Contadores de tarefas ativas e concluídas
- Layout responsivo com container centralizado

## Tecnologias Utilizadas

- **Next.js 16**: Framework React com App Router
- **TypeScript**: Tipagem estática
- **Drizzle ORM**: ORM para SQLite/Turso
- **shadcn/ui**: Componentes UI acessíveis
- **Tailwind CSS**: Estilização
- **Lucide React**: Ícones
- **date-fns**: Formatação de datas

## Observações

- Todos os componentes seguem as melhores práticas do React
- A aplicação é totalmente responsiva
- O código está bem organizado e comentado
- A API é RESTful e segue os padrões HTTP
- A interface é intuitiva e fácil de usar
