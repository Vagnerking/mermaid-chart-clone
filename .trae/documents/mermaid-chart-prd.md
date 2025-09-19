# Documento de Requisitos do Produto - MermaidChart Clone

## 1. Visão Geral do Produto

O MermaidChart Clone é uma aplicação web completa desenvolvida com Vite que permite criar, editar, excluir e gerenciar diagramas usando sintaxe Mermaid. <mcreference link="https://mermaid.js.org/" index="3">3</mcreference> A aplicação replica fielmente todas as funcionalidades do MermaidChart original, oferecendo uma experiência de usuário intuitiva para criação de diagramas complexos através de texto. <mcreference link="https://docs.mermaidchart.com/mermaid-oss/intro/getting-started.html" index="4">4</mcreference>

O produto visa democratizar a criação de diagramas técnicos, permitindo que desenvolvedores e profissionais criem documentação visual de forma eficiente e colaborativa, mantendo compatibilidade total com os formatos Mermaid existentes.

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel | Método de Registro | Permissões Principais |
|-------|-------------------|----------------------|
| Usuário Anônimo | Acesso direto | Criar e editar diagramas localmente, exportar em formatos básicos |
| Usuário Registrado | Email e senha | Salvar diagramas na nuvem, histórico de edições, colaboração básica |
| Usuário Premium | Upgrade por assinatura | Colaboração em tempo real, recursos avançados de IA, exportação premium |

### 2.2 Módulos de Funcionalidades

Nossos requisitos consistem nas seguintes páginas principais:

1. **Página Inicial**: seção hero, navegação principal, galeria de templates, acesso rápido ao editor.
2. **Editor Live**: painel de código Mermaid, preview em tempo real, barra de ferramentas, configurações de diagrama.
3. **Gerenciador de Projetos**: lista de diagramas salvos, organização por pastas, busca e filtros.
4. **Página de Colaboração**: compartilhamento de diagramas, edição colaborativa, comentários e revisões.
5. **Configurações de Usuário**: perfil do usuário, preferências do editor, configurações de exportação.
6. **Página de Autenticação**: login, registro, recuperação de senha.

### 2.3 Detalhes das Páginas

| Nome da Página | Nome do Módulo | Descrição da Funcionalidade |
|----------------|----------------|-----------------------------|
| Página Inicial | Seção Hero | Exibir apresentação do produto, botões de call-to-action, estatísticas de uso |
| Página Inicial | Galeria de Templates | Mostrar templates pré-definidos para diferentes tipos de diagramas (flowchart, sequence, class, gantt, etc.) |
| Página Inicial | Navegação Principal | Menu responsivo com acesso às principais funcionalidades, busca global |
| Editor Live | Painel de Código | Editor de texto com syntax highlighting para Mermaid, auto-complete, validação em tempo real |
| Editor Live | Preview de Diagrama | Renderização instantânea do diagrama, zoom, pan, modo tela cheia |
| Editor Live | Barra de Ferramentas | Botões para salvar, exportar (PNG, SVG, PDF), compartilhar, configurações |
| Editor Live | Histórico de Edições | Timeline automático de mudanças, restauração de versões anteriores |
| Editor Live | Configurações de Diagrama | Temas visuais, configurações de layout, personalização de cores |
| Gerenciador de Projetos | Lista de Diagramas | Visualização em grid/lista dos diagramas salvos, thumbnails, metadados |
| Gerenciador de Projetos | Organização | Criação de pastas, tags, favoritos, ordenação por data/nome |
| Gerenciador de Projetos | Busca e Filtros | Busca por nome/conteúdo, filtros por tipo de diagrama, data de criação |
| Colaboração | Compartilhamento | Geração de links públicos/privados, controle de permissões (visualizar/editar) |
| Colaboração | Edição Colaborativa | Edição simultânea em tempo real, cursores de usuários, sincronização automática |
| Colaboração | Comentários e Revisões | Sistema de comentários no diagrama, sugestões de mudanças, aprovações |
| Configurações | Perfil do Usuário | Informações pessoais, avatar, preferências de conta |
| Configurações | Preferências do Editor | Tema do editor, tamanho da fonte, atalhos de teclado personalizados |
| Configurações | Configurações de Exportação | Formatos padrão, qualidade de imagem, configurações de marca d'água |
| Autenticação | Login/Registro | Formulários de autenticação, integração com OAuth (Google, GitHub), validação |
| Autenticação | Recuperação de Senha | Fluxo de reset de senha por email, validação de token |

## 3. Processo Principal

### Fluxo do Usuário Anônimo
O usuário anônimo acessa a página inicial, explora templates disponíveis, cria um novo diagrama no editor live, edita o código Mermaid com preview em tempo real, e exporta o resultado final em formatos PNG, SVG ou compartilha via link temporário.

### Fluxo do Usuário Registrado
O usuário registrado faz login, acessa seus projetos salvos no gerenciador, cria ou edita diagramas existentes, salva automaticamente na nuvem, organiza projetos em pastas, compartilha diagramas com permissões específicas, e colabora com outros usuários através de comentários.

### Fluxo do Usuário Premium
O usuário premium acessa recursos avançados de IA para geração automática de diagramas, utiliza colaboração em tempo real com múltiplos usuários, exporta em formatos premium (PDF de alta qualidade, formatos vetoriais avançados), e gerencia equipes com controles administrativos.

```mermaid
graph TD
    A[Página Inicial] --> B[Editor Live]
    A --> C[Login/Registro]
    C --> D[Gerenciador de Projetos]
    D --> B
    B --> E[Configurações]
    B --> F[Colaboração]
    F --> G[Compartilhamento]
    D --> H[Organização de Projetos]
    B --> I[Exportação]
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

- **Cores Primárias**: #2563eb (azul principal), #1e40af (azul escuro)
- **Cores Secundárias**: #64748b (cinza), #f8fafc (cinza claro), #10b981 (verde sucesso)
- **Estilo de Botões**: Bordas arredondadas (8px), efeitos de hover suaves, sombras sutis
- **Fonte**: Inter para interface, JetBrains Mono para código (16px padrão, 14px secundário)
- **Estilo de Layout**: Design baseado em cards, navegação superior fixa, sidebar retrátil
- **Ícones**: Lucide React icons, estilo minimalista e consistente

### 4.2 Visão Geral do Design das Páginas

| Nome da Página | Nome do Módulo | Elementos da UI |
|----------------|----------------|----------------|
| Página Inicial | Seção Hero | Gradiente de fundo azul, tipografia bold, botões CTA com animações hover, ilustrações SVG |
| Página Inicial | Galeria de Templates | Grid responsivo 3x3, cards com preview de diagrama, hover effects, categorização por cores |
| Editor Live | Painel de Código | Monaco Editor com tema escuro/claro, números de linha, syntax highlighting Mermaid |
| Editor Live | Preview de Diagrama | Fundo branco/transparente, controles de zoom flutuantes, barra de status inferior |
| Editor Live | Barra de Ferramentas | Layout horizontal responsivo, ícones com tooltips, agrupamento lógico de funcionalidades |
| Gerenciador | Lista de Diagramas | Cards com thumbnails 16:9, metadados sobrepostos, ações rápidas no hover |
| Colaboração | Edição em Tempo Real | Indicadores de presença coloridos, cursores nomeados, notificações toast discretas |
| Configurações | Formulários | Inputs com labels flutuantes, validação visual inline, botões de ação destacados |

### 4.3 Responsividade

A aplicação é desenvolvida com abordagem mobile-first, garantindo experiência otimizada em dispositivos móveis com touch interactions. O layout se adapta progressivamente para tablets (768px+) e desktops (1024px+), com sidebar colapsável em telas menores e reorganização inteligente dos painéis do editor para maximizar o espaço dispon