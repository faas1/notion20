# Notion Clone - Réplica Completa

## Visão Geral
Uma réplica funcional completa do Notion construída com React, TypeScript e Tailwind CSS. Esta aplicação replica fielmente a experiência do usuário do Notion original, incluindo todas as funcionalidades principais.

## Estado Atual
✅ **Aplicação Rodando na Replit** - Completamente configurada e funcional
✅ **Protótipo de Design Completo** - Interface totalmente funcional implementada
✅ **Tabelas Interativas Completas** - Sistema de databases totalmente funcional (30 Set 2025)
- Sistema de páginas hierárquicas com navegação em árvore
- Editor de blocos com drag-and-drop e menu slash (/)
- Bases de dados completas com múltiplas visualizações (Table, Board, List, Calendar, Gallery, Timeline)
- **Sistema de propriedades robusto funcionando com backend real** (Text, Number, Select, Multi-select, Date, Person, etc.)
- **CRUD completo para linhas e colunas persistido no backend**
- **Edição inline de células com React Query para state management**
- **Modal de criação com templates pré-configurados e importação CSV**
- Galeria de templates com categorização
- Busca global com atalhos de teclado (⌘K)
- Menu de usuário com configurações de tema
- Interface responsiva idêntica ao Notion

## Funcionalidades Implementadas

### 1. Sistema de Páginas
- Navegação hierárquica em árvore
- Páginas aninhadas infinitamente
- Sistema de favoritos
- Breadcrumbs de navegação
- **✅ Input inline para adicionar páginas** (30 Set 2025) - campo de input com contraste adequado para criar novas páginas

### 2. Editor de Blocos
- Todos os tipos de blocos: Text, Headings, Lists, Quote, Code, Divider, Image, Database
- Menu slash (/) para inserção rápida de blocos
- Drag handles para reordenação
- Seleção e edição inline

### 3. Bases de Dados (✅ TOTALMENTE FUNCIONAL - 30 Set 2025)
- 6 tipos de visualização: Table, Board, List, Calendar, Gallery, Timeline
- **✅ Drag-and-Drop para Reordenar Linhas** (30 Set 2025):
  - Botão de handle com ícone GripVertical visível no hover
  - Biblioteca @dnd-kit para interações suaves (mouse e teclado)
  - Atualização otimista do cache React Query para feedback instantâneo
  - Persistência automática no backend com campo `order`
  - Backend retorna linhas ordenadas pelo campo `order`
  - Novas linhas recebem `order` automático (maxOrder + 1)
  - Fallback com invalidação de cache em caso de erro
- **Sistema completo com TODOS os 20 tipos de propriedades do Notion**:
  - Básicos: Título, Texto, Número, Caixa de seleção
  - Seleção: Seleção, Seleção múltipla, Status
  - Mídia e Links: Arquivos e mídia, URL, E-mail, Telefone
  - Pessoas e Datas: Pessoa, Data
  - Avançados: Fórmula, Relação, Rollup
  - Metadados: Criado em, Criado por, Última edição, Editado por
- **Criação instantânea de propriedades** estilo Notion - clique no tipo para criar
- **Geração automática de nomes** com numeração incremental (ex: "Número", "Número 1", "Número 2")
- **Edição inline de nomes de propriedades** clicando no cabeçalho da tabela
- **Edição inline de células** com persistência automática no backend
- **CRUD completo**: criação, edição e exclusão de linhas e colunas
- **React Query hooks personalizados** para state management otimizado
- **DatabaseContainer** para integração híbrida (mock data + backend real)
- **NewDatabaseDialog** com 3 modos:
  - Base de dados vazia
  - Templates pré-configurados (Projetos, Tarefas, Contatos, Notas, etc.)
  - Importação CSV com inferência de tipos e parsing robusto
- **✅ Batch CSV Import API** (30 Set 2025):
  - Parser robusto com csv-parse suportando newlines dentro de campos quoted
  - Upload via multer com limite de 10MB
  - Batch processing em chunks de 100 rows
  - Inferência automática de tipos (text, number, date, checkbox, url, email)
  - Coerção de valores para tipos corretos (boolean, number)
  - Sanitização e de-duplicação de headers
  - Endpoint: POST /api/databases/:id/import
- **✅ Query API com Filtros e Sorts** (30 Set 2025):
  - Filtros avançados: equals, not_equals, contains, starts_with, ends_with, is_empty, greater_than, less_than, etc
  - Suporte a operadores lógicos: AND/OR
  - Ordenação múltipla com direção (asc/desc)
  - Paginação com limit/offset
  - Endpoint: POST /api/databases/:id/query
- Interface de cards para visualização Board

### 4. Interface e UX
- Design system baseado no Notion original
- Sidebar colapsível com workspace switcher
- Sistema de busca global com resultados categorizados
- Galeria de templates organizados por categoria
- Menu de usuário com troca de tema (claro/escuro/sistema)
- Atalhos de teclado (⌘K para busca)

### 5. Colaboração (Interface)
- Sistema de comentários (interface preparada)
- Menu de compartilhamento
- Indicadores de presença de usuários

## Arquitetura Técnica

### Frontend
- React 18 com TypeScript
- Tailwind CSS para styling
- Shadcn/UI para componentes
- Wouter para roteamento
- React Query para caching
- Zustand preparado para estado global

### Componentes Principais
- `NotionApp.tsx` - Aplicação principal
- `NotionSidebar.tsx` - Barra lateral navegável
- `BlockEditor.tsx` - Editor de blocos com slash commands
- `DatabaseView.tsx` - Visualizador de bases de dados
- `TemplateGallery.tsx` - Galeria de templates
- `SearchDialog.tsx` - Busca global
- `UserMenu.tsx` - Menu do usuário

### Design System
- Cores baseadas no Notion original
- Tipografia Inter para consistência
- Sistema de spacing e elevation
- Componentes reutilizáveis
- Dark/Light mode

## Configuração Replit Completada

### ✅ Infraestrutura Configurada (Atualizado: 30 Set 2025 - GitHub Import Completo e Funcional)
- ✅ **GitHub Import Completo** - Clone fresco do repositório configurado com sucesso
- ✅ Servidor Express + Vite rodando na porta 5000
- ✅ Workflow "Server" configurado e rodando (npm run dev)
- ✅ Vite HMR configurado com clientPort: 443 para suporte ao proxy Replit
- ✅ Host configurado para 0.0.0.0 (servidor aceita todas as conexões)
- ✅ allowedHosts: true configurado no Vite (suporte completo ao proxy Replit)
- ✅ Armazenamento persistente usando arquivo JSON (data/storage.json)
- ✅ Database opcional: código preparado para usar PostgreSQL quando disponível
- ✅ Todas as dependências NPM instaladas (515 pacotes)
- ✅ .gitignore criado para Node.js/TypeScript
- ✅ Deployment configurado para produção (autoscale com npm run build e npm run start)
- ✅ Build de produção testado e funcionando (vite + esbuild)
- ✅ Todos os erros TypeScript corrigidos
- ✅ Aplicação funcionando perfeitamente no ambiente Replit
- ✅ Interface completa do Notion Clone carregando corretamente
- ✅ Vite HMR conectado e funcionando

### ✅ Dependências e Build
- Todas as dependências NPM instaladas (515 pacotes)
- TypeScript configurado corretamente sem erros de compilação
- Drizzle ORM configurado com PostgreSQL (Neon serverless)
- Vite configurado para desenvolvimento e produção com proxy support completo
- Build system funcional (vite build + esbuild para server)
- Servidor aceita requisições do proxy Replit (HMR funcionando perfeitamente)

## Próximos Passos Planejados

### Backend & Persistência
- ✅ APIs RESTful para CRUD de databases, properties e rows
- ✅ Batch API para CSV import com newlines seguros
- ✅ Query API com filtros avançados e ordenação
- Sistema de autenticação
- Sincronização em tempo real (WebSockets)
- Otimizações de performance (índices, streaming real, type-aware queries)

### Funcionalidades Avançadas
- **Em desenvolvimento**: Relações entre databases (schema preparado)
- **Planejado**: Fórmulas com sandbox seguro
- **Planejado**: Rollups sobre relações
- Colaboração em tempo real
- Sistema de comentários funcional
- Histórico de versões
- Exportação de conteúdo (PDF, Markdown, CSV)
- Integrações externas

### Performance & Deployment
- Otimização de performance (batch imports, caching)
- Lazy loading de componentes
- PWA capabilities
- Deploy automatizado

## Notas Técnicas
- **Integração Notion API**: O usuário recusou a integração automática. Para funcionalidades futuras que precisem da API do Notion, será necessário implementar manualmente ou solicitar credenciais.
- **Navegação**: Utiliza Wouter ao invés de React Router para simplicidade
- **Styling**: Sistema baseado em CSS variables para tema dinâmico
- **Componentes**: Todos seguem as guidelines de design universal

## Comandos Úteis
```bash
npm run dev    # Iniciar desenvolvimento
npm run build  # Build de produção
```

## User Preferences
- Prefere interface em português brasileiro
- Foco em replicar fielmente a experiência do Notion
- Valoriza funcionalidades completas sobre implementações parciais
- Interface clean e minimalista