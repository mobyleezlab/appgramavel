# Gramável: Guia de Design System

Guia oficial de interface do Gramável (PWA mobile-first de descoberta turística em Gramado e Canela). A fonte de verdade dos valores é o código: `src/index.css` (tokens) e `tailwind.config.ts` (escalas). Este documento explica como usá-los. Se o código e o guia divergirem, corrija o guia na mesma alteração.

## 1. Princípios

- **Acolhedor**: transmite hospitalidade e convida à exploração.
- **Intuitivo**: poucas decisões por tela, ações óbvias.
- **Consistente**: o mesmo elemento tem sempre a mesma aparência e o mesmo comportamento.
- **Mobile-first**: pensado para o celular, em uso na rua; alvos de toque grandes e boa legibilidade.
- **Acessível**: contraste mínimo de 4,5:1 para texto e navegação completa por leitor de tela.

## 2. Design tokens

### 2.1 Cores

Todas as cores vêm de variáveis CSS em HSL, com versão clara e escura. Nunca usar hex, rgb ou cores nativas do Tailwind (`bg-blue-500`) nos componentes.

| Token | Claro | Uso |
| :--- | :--- | :--- |
| `background` | `0 0% 98%` | Fundo do app |
| `foreground` | `222 47% 11%` | Texto principal |
| `card` | `0 0% 100%` | Cards e superfícies elevadas |
| `primary` | `234 80% 62%` | Ações principais, seleção ativa, links de destaque |
| `primary-foreground` | `0 0% 100%` | Texto sobre `primary` |
| `secondary` | `210 40% 96%` | Superfícies neutras: chips inativos, áreas de apoio |
| `muted` / `muted-foreground` | `210 40% 96%` / `215 16% 40%` | Fundo neutro / **único** cinza de texto secundário |
| `accent` | `234 100% 96%` | Tinta clara da primária: hover e seleção em listas e menus |
| `accent-foreground` | `234 70% 36%` | Texto sobre `accent` |
| `border` | `214 32% 91%` | Bordas de cards e divisores |
| `input` | `214 20% 80%` | Borda de campos (mais escura que `border`) |
| `ring` | `234 80% 62%` | Anel de foco |
| `destructive` | `0 72% 51%` | Ações destrutivas e erros |

**Regras**
- `accent` **não** é cor de destaque sólida. Para destaque sólido, use `primary`.
- Texto secundário sempre `text-muted-foreground`. Não criar novos tons de cinza para texto.
- Status: `success`, `warning`, `info`, cada um com seu `-foreground`. O `warning` (âmbar) usa texto escuro. `rating` é só para estrelas de avaliação.
- Tokens `badge-*` são decorativos por categoria e não representam status.
- O gradiente `bg-gradient-primary` é só para áreas grandes e decorativas, nunca com texto pequeno por cima.
- O modo escuro é obrigatório: todo token novo precisa de valor em `:root` e em `.dark`.

### 2.2 Tipografia

- **Fonte**: Plus Jakarta Sans (400 a 800), carregada via Google Fonts com `display=swap`. Classes `font-sans` (corpo) e `font-heading` (títulos), ambas apontando para a mesma família, com fallback para a fonte do sistema.
- **Escala semântica** (usar estes nomes em vez de tamanhos soltos):

| Classe | Tamanho / altura de linha | Peso | Uso |
| :--- | :--- | :--- | :--- |
| `text-headline` | 24 / 32 | 700 | Título de página |
| `text-title` | 18 / 24 | 600 | Título de seção |
| `text-title-sm` | 16 / 22 | 600 | Título de card, item de lista |
| `text-body` | 14 / 20 | 400 | Texto corrido |
| `text-caption` | 12 / 16 | 400 | Legendas, metadados |
| `text-overline` | 12 / 16 | 600 | Rótulos de seção em caixa alta (`uppercase`) |

- Campos de texto usam 16px (`text-base`) para evitar zoom automático no iOS.
- Proibido tamanho arbitrário (`text-[13px]`).

### 2.3 Espaçamento

Usar a escala do Tailwind (`p-4`, `gap-2`, `space-y-4`). Evitar valores arbitrários (`p-[13px]`).

### 2.4 Border radius

| Classe | Valor | Uso |
| :--- | :--- | :--- |
| `rounded-control` | 9999px | Botões, inputs, chips, badges, paginação |
| `rounded-tile` | 16px | Tiles de categoria, skeletons retangulares, imagens pequenas |
| `rounded-card` | 24px | Cards, mapa, modais, dialogs, card de login |

`rounded-lg`, `md` e `sm` continuam existindo para uso interno do shadcn. Não usar `rounded-xl`, `rounded-2xl`, `rounded-3xl` nem `rounded-[..px]` em código novo.

### 2.5 Sombras

`shadow-card` e `shadow-card-hover`, definidas por variáveis em `src/index.css` (no modo escuro são sombras pretas, não derivadas do texto).

### 2.6 Movimento

Animações disponíveis: `animate-fade-in-up`, `animate-fade-in-scale`, `animate-scale-in`, `animate-page-in`, `animate-shimmer`, `animate-pulse-ring`, `animate-progress`. O CSS global respeita `prefers-reduced-motion`.

## 3. Componentes

Base: shadcn/ui, sempre customizado pelos tokens acima.

### 3.1 Button
- `rounded-control`, altura `h-12`, texto `text-base`.
- Variantes: `default`, `outline` (fundo branco e borda, usada em "Entrar com Google"), `ghost`, `link`, `destructive`.
- Um botão primário por tela, no máximo.

### 3.2 Input e Textarea
- `Input`: `rounded-control`, `h-12`, `text-base`, borda `border-input`.
- `Textarea`: `rounded-tile`, mesma borda.
- Estados `focus` (anel `ring`), `disabled` e `error` (borda `destructive` e mensagem abaixo do campo).
- Botões e campos nunca compartilham o mesmo estilo visual.

### 3.3 Card
- `rounded-card`, `shadow-card`, fundo `card`.
- Lista de lugares: imagem no topo, título `text-title-sm`, metadados `text-caption text-muted-foreground`.

### 3.4 Chip de categoria e Badge
- Um único componente com variantes: ativo (`primary`) e inativo (`secondary`). O badge dentro do card é a mesma variante em tamanho reduzido.
- `rounded-control`, ícone Lucide à esquerda, altura `h-10` (chip) ou menor (badge).

### 3.5 Tile de categoria
- `rounded-tile`, ícone em `primary`, rótulo centralizado, área de toque mínima de 44px.

### 3.6 Navegação inferior
- Cinco destinos: início, mapa, ação central (IA), cupons, conta/entrar.
- Ícones com `aria-label` e rótulo de texto curto abaixo. Item ativo em `primary`.
- Respeitar a área segura com `pb-safe`.

### 3.7 Dialog e AlertDialog
- `rounded-card`. Textos e ações em português do Brasil. Ação destrutiva com variante `destructive`.

### 3.8 Skeleton
- `rounded-tile` para retângulos e `rounded-control` para círculos. Reproduzir a estrutura real do conteúdo para evitar saltos de layout.

### 3.9 Paginação
- Rótulos "Anterior" e "Próximo", botões `rounded-control`.

### 3.10 Ícones
- Somente Lucide React. `h-4 w-4` ou `h-5 w-5` junto a texto; maiores para destaque.
- Todo ícone interativo tem `aria-label`; ícone decorativo tem `aria-hidden`.

## 4. Diretrizes de UX

### 4.1 Estados vazios
Usar o componente `EmptyState`: ícone, título, uma linha de apoio e **sempre** um botão de ação relevante (ex.: "Explorar lugares" em Cupons).

### 4.2 Carregamento
- Skeletons para conteúdo principal.
- `Loader2` dentro do botão para ações rápidas.

### 4.3 Feedback
- `sonner` para toasts, em português do Brasil, tom acolhedor e específico.
- Sucesso: "Que bom ver você de novo!", "Imagem enviada com sucesso!"
- Erro: "Ops! Tivemos um problema ao entrar. Verifique sua conexão.", "E-mail ou senha incorretos."

### 4.4 Formatação
- Distâncias em pt-BR: `3,1 km`, `850 m`. Acima de 100 km, ocultar a distância.
- Notas de avaliação com uma casa decimal e vírgula: `4,9`.

### 4.5 Acessibilidade
- Contraste mínimo de 4,5:1 para texto normal e 3:1 para texto grande e ícones.
- Todo elemento interativo tem nome acessível (`aria-label`, texto ou `alt`).
- Alvos de toque de pelo menos 44 × 44px.
- Não depender só da cor para transmitir estado.

## 5. Copywriting

- Idioma: português do Brasil. Tom amigável, convidativo e informativo.
- Termos padronizados: "Gramável", "Cupons", "Estabelecimentos". ("Roteiros" e "Memórias" foram removidos do produto.)
- Login: "Esqueci minha senha" e "Continuar como visitante" com o mesmo tamanho (`text-sm`); "Criar conta" em `primary` semibold.

## 6. Checklist para novas telas

1. Só tokens de cor, sem hex nem classes nativas de cor.
2. Raios `control`, `tile` ou `card`.
3. Tamanhos de texto pela escala semântica.
4. Funciona no modo escuro.
5. Botões só com ícone têm `aria-label`.
6. Estado vazio, de carregamento e de erro definidos.
7. Testado em largura de 360px.
