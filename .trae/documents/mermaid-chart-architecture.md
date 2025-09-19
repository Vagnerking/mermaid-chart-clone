# Documento de Arquitetura Técnica - MermaidChart Clone

## 1. Design da Arquitetura

```mermaid
graph TD
    A[Navegador do Usuário] --> B[Aplicação React Frontend]
    B --> C[Supabase SDK]
    C --> D[Serviços Supabase]
    B --> E[Mermaid.js Library]
    B --> F[Monaco Editor]
    B --> G[Socket.io Client]
    H[Node.js Backend] --> I[Socket.io Server]
    H --> J[Supabase Server SDK]
    J --> D
    G --> I

    subgraph "Camada Frontend"
        B
        E
        F
        G
    end

    subgraph "Camada Backend"
        H
        I
    end

    subgraph "Camada de Serviços (Supabase)"
        D
    end
```

## 2. Descrição das Tecnologias

- **Frontend**: React@18 + TypeScript + Tailwind CSS@3 + Vite
- **Backend**: Node.js@20 + Express@4 + Socket.io@4
- **Banco de Dados**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth
- **Armazenamento**: Supabase Storage
- **Editor**: Monaco Editor + Mermaid.js@10
- **Colaboração**: Socket.io para tempo real

## 3. Definições de Rotas

| Rota | Propósito |
|------|----------|
| / | Página inicial com hero section e galeria de templates |
| /editor | Editor live para criação e edição de diagramas |
| /editor/:id | Editor com diagrama específico carregado |
| /projects | Gerenciador de projetos e diagramas salvos |
| /project/:id | Visualização detalhada de um projeto específico |
| /shared/:shareId | Visualização pública de diagrama compartilhado |
| /collaborate/:id | Sala de colaboração em tempo real |
| /login | Página de autenticação (login/registro) |
| /profile | Configurações de perfil do usuário |
| /settings | Configurações gerais da aplicação |

## 4. Definições de API

### 4.1 APIs Principais

**Autenticação de usuário**
```
POST /api/auth/login
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| email | string | true | Email do usuário |
| password | string | true | Senha do usuário |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da autenticação |
| user | object | Dados do usuário autenticado |
| token | string | Token JWT para sessão |

Exemplo:
```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123"
}
```

**Gerenciamento de diagramas**
```
POST /api/diagrams
GET /api/diagrams
PUT /api/diagrams/:id
DELETE /api/diagrams/:id
```

**Colaboração em tempo real**
```
POST /api/collaborate/join/:diagramId
POST /api/collaborate/leave/:diagramId
```

**Exportação de diagramas**
```
POST /api/export/png
POST /api/export/svg
POST /api/export/pdf
```

## 5. Diagrama da Arquitetura do Servidor

```mermaid
graph TD
    A[Cliente / Frontend] --> B[Camada de Controle]
    B --> C[Camada de Serviço]
    C --> D[Camada de Repositório]
    D --> E[(Supabase Database)]
    
    B --> F[Socket.io Handler]
    F --> G[Collaboration Service]
    G --> D
    
    C --> H[Mermaid Renderer]
    C --> I[Export Service]
    
    subgraph Servidor
        B
        C
        D
        F
        G
        H
        I
    end
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
    USERS ||--o{ DIAGRAMS : creates
    USERS ||--o{ COLLABORATIONS : participates
    DIAGRAMS ||--o{ COLLABORATIONS : has
    DIAGRAMS ||--o{ VERSIONS : has
    DIAGRAMS ||--o{ SHARES : shared_as
    USERS ||--o{ FOLDERS : owns
    FOLDERS ||--o{ DIAGRAMS : contains

    USERS {
        uuid id PK
        string email
        string name
        string avatar_url
        string plan
        timestamp created_at
        timestamp updated_at
    }
    
    DIAGRAMS {
        uuid id PK
        uuid user_id FK
        uuid folder_id FK
        string title
        text content
        string diagram_type
        json settings
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }
    
    VERSIONS {
        uuid id PK
        uuid diagram_id FK
        text content
        string change_description
        timestamp created_at
    }
    
    COLLABORATIONS {
        uuid id PK
        uuid diagram_id FK
        uuid user_id FK
        string permission
        timestamp joined_at
    }
    
    SHARES {
        uuid id PK
        uuid diagram_id FK
        string share_token
        string permission
        timestamp expires_at
        timestamp created_at
    }
    
    FOLDERS {
        uuid id PK
        uuid user_id FK
        string name
        string color
        timestamp created_at
    }
```

### 6.2 Linguagem de Definição de Dados

**Tabela de Usuários (users)**
```sql
-- criar tabela
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- políticas RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- permissões
GRANT SELECT ON users TO authenticated;
GRANT UPDATE ON users TO authenticated;
```

**Tabela de Diagramas (diagrams)**
```sql
-- criar tabela
CREATE TABLE diagrams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    diagram_type VARCHAR(50) DEFAULT 'flowchart',
    settings JSONB DEFAULT '{}',
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- criar índices
CREATE INDEX idx_diagrams_user_id ON diagrams(user_id);
CREATE INDEX idx_diagrams_folder_id ON diagrams(folder_id);
CREATE INDEX idx_diagrams_created_at ON diagrams(created_at DESC);
CREATE INDEX idx_diagrams_public ON diagrams(is_public) WHERE is_public = true;

-- políticas RLS
ALTER TABLE diagrams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own diagrams" ON diagrams FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view public diagrams" ON diagrams FOR SELECT USING (is_public = true);
CREATE POLICY "Users can manage own diagrams" ON diagrams FOR ALL USING (auth.uid() = user_id);

-- permissões
GRANT SELECT ON diagrams TO anon;
GRANT ALL PRIVILEGES ON diagrams TO authenticated;
```

**Tabela de Versões (versions)**
```sql
-- criar tabela
CREATE TABLE versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagram_id UUID REFERENCES diagrams(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    change_description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- criar índices
CREATE INDEX idx_versions_diagram_id ON versions(diagram_id);
CREATE INDEX idx_versions_created_at ON versions(created_at DESC);

-- políticas RLS
ALTER TABLE versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view versions of own diagrams" ON versions FOR SELECT 
USING (EXISTS (SELECT 1 FROM diagrams WHERE diagrams.id = versions.diagram_id AND diagrams.user_id = auth.uid()));

-- permissões
GRANT ALL PRIVILEGES ON versions TO authenticated;
```

**Tabela de Colaborações (collaborations)**
```sql
-- criar tabela
CREATE TABLE collaborations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagram_id UUID REFERENCES diagrams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permission VARCHAR(20) DEFAULT 'view' CHECK (permission IN ('view', 'edit', 'admin')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(diagram_id, user_id)
);

-- criar índices
CREATE INDEX idx_collaborations_diagram_id ON collaborations(diagram_id);
CREATE INDEX idx_collaborations_user_id ON collaborations(user_id);

-- políticas RLS
ALTER TABLE collaborations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view collaborations they participate in" ON collaborations FOR SELECT 
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM diagrams WHERE diagrams.id = collaborations.diagram_id AND diagrams.user_id = auth.uid()));

-- permissões
GRANT ALL PRIVILEGES ON collaborations TO authenticated;
```

**Tabela de Compartilhamentos (shares)**
```sql
-- criar tabela
CREATE TABLE shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    diagram_id UUID REFERENCES diagrams(id) ON DELETE CASCADE,
    share_token VARCHAR(255) UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'base64url'),
    permission VARCHAR(20) DEFAULT 'view' CHECK (permission IN ('view', 'edit')),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- criar índices
CREATE INDEX idx_shares_diagram_id ON shares(diagram_id);
CREATE INDEX idx_shares_token ON shares(share_token);
CREATE INDEX idx_shares_expires_at ON shares(expires_at);

-- políticas RLS
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view shares by token" ON shares FOR SELECT USING (true);
CREATE POLICY "Diagram owners can manage shares" ON shares FOR ALL 
USING (EXISTS (SELECT 1 FROM diagrams WHERE diagrams.id = shares.diagram_id AND diagrams.user_id = auth.uid()));

-- permissões
GRANT SELECT ON shares TO anon;
GRANT ALL PRIVILEGES ON shares TO authenticated;
```

**Tabela de Pastas (folders)**
```sql
-- criar tabela
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(7) DEFAULT '#64748b',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- criar índices
CREATE INDEX idx_folders_user_id ON folders(user_id);

-- políticas RLS
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own folders" ON folders FOR ALL USING (auth.uid() = user_id);

-- permissões
GRANT ALL PRIVILEGES ON folders TO authenticated;

-- dados iniciais
INSERT INTO folders (user_id, name, color) 
SELECT id, 'Meus Diagramas', '#2563eb' FROM users;
```