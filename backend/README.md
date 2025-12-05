# Sistema de Cadastro de Candidatos com Análise de CV

API REST para cadastro e gerenciamento de candidatos com extração automática de dados de currículos em PDF.

## Tecnologias

- **Node.js**
- **Express**
- **PostgreSQL**
- **Sequelize** - ORM
- **JWT** - Autenticação
- **Multer** - Upload de arquivos
- **pdf-parse** - Extração de texto de PDFs
- **ViaCEP** - Busca de endereços por CEP

## Funcionalidades

### Autenticação
- [x] Registro de usuários
- [x] Login com JWT
- [x] Proteção de rotas privadas

### Gestão de Candidatos
- [x] Upload de currículo em PDF
- [x] Extração automática de dados (nome, email, telefone)
- [x] Preenchimento automático de endereço via CEP
- [x] Listagem com paginação
- [x] Filtros combinados (nome, email)
- [x] Busca full-text no conteúdo do currículo
- [x] Tratamento de PDFs escaneados

### Processamento de PDF
- [x] Pipeline de extração: Upload → Parsing → Sanitização → Armazenamento
- [x] Regex robusto para extração de dados
- [x] Normalização de texto
- [x] Validação de formato PDF

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

## Instalação
```bash
# Clone o repositório
git clone <seu-repositorio>
cd backend

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais
```

## Configuração

Crie um arquivo `.env` na raiz do backend:
```env
# Banco de dados
DATABASE_URL=postgresql://usuario:senha@host:porta/database

# JWT
JWT_SECRET=seu_secret_super_secreto_aqui

# Servidor
PORT=3000
NODE_ENV=development
```

## Execução

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## Documentação da API

### Autenticação

#### Registro
```http
POST /auth/register
Content-Type: application/json

{
  "username": "João Silva",
  "email": "joao@email.com",
  "password": "senha123"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "message": "Login realizado com sucesso!",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "username": "João Silva",
    "email": "joao@email.com"
  }
}
```

### Candidatos (Rotas Protegidas)

> **Atenção:** Todas as rotas abaixo requerem o header:
> ```
> Authorization: Bearer {seu-token-jwt}
> ```

#### Criar Candidato
```http
POST /candidates
Content-Type: multipart/form-data

pdf: [arquivo.pdf]
cep: "80010000"
```

**Resposta:**
```json
{
  "message": "Candidato criado com sucesso!",
  "candidate": {
    "id": "uuid",
    "name": "Maria Santos",
    "email": "maria@email.com",
    "phoneNumber": "(41) 99999-9999",
    "cep": "80010000",
    "street": "Rua XV de Novembro",
    "city": "Curitiba",
    "state": "PR",
    "fileName": "curriculo.pdf",
    "resumeContent": "texto completo do CV..."
  }
}
```

#### Listar Candidatos
```http
GET /candidates?page=1&limit=10&name=Maria&search=javascript
```

**Query Params:**
- `page` - Número da página (padrão: 1)
- `limit` - Items por página (padrão: 10)
- `name` - Filtro por nome
- `email` - Filtro por email
- `search` - Busca full-text no conteúdo do CV

**Resposta:**
```json
{
  "total": 50,
  "page": 1,
  "totalPages": 5,
  "perPage": 10,
  "candidates": [...]
}
```

#### Buscar Candidato por ID
```http
GET /candidates/:id
```

#### Atualizar Candidato
```http
PUT /candidates/:id
Content-Type: application/json

{
  "name": "Maria Silva Santos",
  "phoneNumber": "(41) 98888-8888"
}
```

#### Deletar Candidato
```http
DELETE /candidates/:id
```

## Arquitetura
```
backend/
├── src/
│   ├── config/          # Configurações (DB, etc)
│   ├── controllers/     # Controladores (authController, candidateController, userController)
│   ├── middlewares/     # Interceptadores (auth, upload, validateUuid, errorHandler)
│   ├── migrations/      # Migrações do banco de dados
│   ├── models/          # Modelos Sequelize (User, Candidate)
│   ├── repositories/    # Acesso aos dados (candidateRepository)
│   ├── routes/          # Rotas da API (authRoutes, candidateRoutes, userRoutes)
│   ├── seeders/        # Seeds para popular o banco de dados
│   ├── services/        # Serviços auxiliares
│   │   ├── pdf/        # Pipeline de processamento PDF (pdfExtractor, pdfParser, pdfPipeline, textSanitizer)
│   │   ├── viaCep/     # Integração ViaCEP (viaCepService)
│   │   └── files/      # Gerenciamento de arquivos (fileService)
│   └── utils/          # Utilidades (errors, logger)
├── uploads/            # PDFs enviados
├── .env               # Variáveis de ambiente (gitignored)
├── .env.example       # Variáveis de ambiente exemplo
├── app.js             # Configuração da aplicação Express
├── server.js          # Ponto de entrada
├── package.json       # Dependências e scripts
└── README.md          # Esta documentação
```

## Diferenciais Implementados

### Boas Práticas
- Repository Pattern para acesso aos dados
- Custom errors para tratamento consistente
- Logger estruturado
- Validações robustas
- Separação de responsabilidades

### Processamento de PDF
- Pipeline separado (extração → parsing → sanitização)
- Regex otimizado para currículos brasileiros
- Normalização de texto
- Detecção de PDFs escaneados
- Tratamento de diferentes templates (Canva, Word, LinkedIn)

### Busca e Performance
- Busca full-text com PostgreSQL (tsvector + GIN index)
- Paginação server-side
- Filtros combinados
- Ranking por relevância

## Testes

### Testar extração de PDF
```bash
# Envie diferentes tipos de currículos
curl -X POST http://localhost:3000/candidates \
  -H "Authorization: Bearer {token}" \
  -F "pdf=@curriculo.pdf" \
  -F "cep=80010000"
```

## Troubleshooting

### Erro: "PDF não contém texto extraível"
- O PDF está escaneado (imagem)
- Solução: Envie um PDF com texto selecionável ou informe os dados manualmente

### Erro: "CEP inválido"
- Use apenas números: `80010000` (não `80010-000`)

### Erro: "Token inválido"
- Verifique se o token JWT está no formato: `Bearer {token}`
- Faça login novamente para obter um token válido

## Licença

Este projeto foi desenvolvido como parte de um teste técnico.

---

Desenvolvido com Node.js, Express e PostgreSQL.