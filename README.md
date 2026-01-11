# Frontend Backoffice App

Aplicação frontend do painel de administração, construída com React, TypeScript e Vite.

---

## Tecnologias

| Tecnologia | Versão | Descrição |
|------------|--------|-----------|
| React | 18.3.1 | Biblioteca de UI |
| TypeScript | 5.8.3 | Tipagem estática |
| Vite | 6.0.5 | Bundler e dev server |
| Tailwind CSS | 3.4.17 | Framework CSS utilitário |
| React Router | 6.30.1 | Roteamento SPA |
| TanStack Query | 5.83.0 | Gerenciamento de estado server-side |
| React Hook Form | 7.61.1 | Formulários performáticos |
| Zod | 3.25.76 | Validação de schemas |
| Zustand | 5.0.2 | Gerenciamento de estado global |
| Axios | 1.7.9 | Cliente HTTP |
| Lucide React | 0.462.0 | Ícones |
| Vitest | 2.1.8 | Framework de testes |

---

## Estrutura de Pastas

```
src/
├── assets/                    # Arquivos estáticos (imagens, ícones)
│   ├── images/
│   └── icons/
│
├── components/                # Componentes React
│   ├── ui/                    # Componentes de UI primitivos
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Label.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── index.ts
│   ├── common/                # Componentes compartilhados
│   ├── forms/                 # Componentes de formulário
│   └── layout/                # Componentes de layout (Header, Sidebar, etc.)
│
├── config/                    # Configurações da aplicação
│   └── constants.ts           # Constantes globais
│
├── contexts/                  # React Contexts
│
├── hooks/                     # Custom hooks
│   ├── useIsMobile.ts
│   ├── useToast.ts
│   └── index.ts
│
├── pages/                     # Páginas da aplicação
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── index.ts
│   ├── dashboard/
│   │   ├── DashboardPage.tsx
│   │   └── index.ts
│   ├── NotFoundPage.tsx
│   └── index.ts
│
├── routes/                    # Configuração de rotas
│   └── index.tsx
│
├── services/                  # Serviços e integrações
│   ├── api/
│   │   ├── client.ts          # Instância do Axios
│   │   └── index.ts
│   └── auth/
│       ├── authService.ts     # Serviço de autenticação
│       └── index.ts
│
├── stores/                    # Zustand stores
│
├── styles/                    # Estilos globais
│   └── globals.css            # CSS global + variáveis de tema
│
├── types/                     # Tipos TypeScript
│   └── index.ts
│
├── utils/                     # Funções utilitárias
│   ├── cn.ts                  # Merge de classes Tailwind
│   └── index.ts
│
├── App.tsx                    # Componente raiz
└── main.tsx                   # Entry point
```

---

## Padrões de Organização

### Componentes

- **UI Components**: Componentes primitivos e reutilizáveis (Button, Input, etc.)
- **Common Components**: Componentes compartilhados entre páginas
- **Layout Components**: Estrutura de layout (Header, Sidebar, Footer)
- **Form Components**: Componentes específicos para formulários

### Serviços

- **API Client**: Instância centralizada do Axios com interceptors
- **Feature Services**: Serviços específicos por domínio (auth, users, etc.)

### Estado

- **Server State**: TanStack Query para dados do servidor
- **Global State**: Zustand para estado global da aplicação
- **Local State**: useState/useReducer para estado de componentes

---

## Comandos

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview

# Linting
npm run lint

# Testes
npm run test

# Testes com UI
npm run test:ui

# Cobertura de testes
npm run test:coverage
```

---

## Variáveis de Ambiente

Crie um arquivo `.env` baseado no `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Design System

### Cores (Tema Escuro)

| Variável | Valor | Uso |
|----------|-------|-----|
| `--background` | #0d1117 | Fundo principal |
| `--foreground` | #f8fafc | Texto principal |
| `--primary` | #22d3ee | Cor de destaque (ciano) |
| `--muted` | #1e293b | Elementos secundários |
| `--border` | #27344a | Bordas |
| `--destructive` | #ef4444 | Erros e ações destrutivas |

### Tipografia

- **Corpo**: Inter (sans-serif)
- **Títulos**: Space Grotesk (display)

### Animações

- `animate-float`: Flutuação suave
- `animate-pulse-glow`: Brilho pulsante
- `animate-slide-up`: Entrada de baixo para cima
- `animate-fade-in`: Fade in

---

## Convenções

| Regra | Valor |
|-------|-------|
| Nomenclatura de arquivos | PascalCase para componentes |
| Nomenclatura de funções | camelCase |
| Exports | Named exports para utilitários, default para páginas |
| Comentários | JSDoc em funções públicas |
| Imports | Alias `@/` para src/ |
