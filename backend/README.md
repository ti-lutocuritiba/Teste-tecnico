Claro — vou **atualizar o README** adicionando os endpoints que estavam faltando relacionados a **upload, atualização de arquivo PDF e atualização parcial por PDF**, além de esclarecer como funciona o fluxo `updateFromPdf`.

Vou manter o mesmo estilo e sem emojis.

---

# Sistema de Cadastro de Candidatos com Análise de CV

API REST para cadastro e gerenciamento de candidatos com extração automática de dados de currículos em PDF.

## Tecnologias

* Node.js
* Express
* PostgreSQL
* Sequelize (ORM)
* JWT (Autenticação)
* Multer (Upload de arquivos)
* pdf-parse (Extração de texto de PDFs)
* ViaCEP (Busca de endereço por CEP)

---

# Funcionalidades

### Autenticação

* Registro de usuários
* Login com JWT
* Rotas protegidas

### Gestão de Candidatos

* Upload de currículo em PDF
* Extração automática de dados (nome, email, telefone)
* Atualização de arquivo (com extração opcional)
* Preenchimento automático de endereço via CEP
* Listagem com paginação e filtros
* Busca full-text no conteúdo do currículo
* Deleção com remoção física do arquivo

### Processamento de PDF

* Pipeline de extração
* Regex otimizado para textos brasileiros
* Normalização e sanitização de dados
* Detecção de PDFs escaneados

---

# Instalação

```bash
git clone <seu-repositorio>
cd backend
npm install
cp .env.example .env
```

Edite o `.env` conforme necessário.

---

# Execução

```bash
npm run dev   # Desenvolvimento
npm start     # Produção
```

Servidor padrão:

```
http://localhost:3000
```

---

# Documentação da API

## Autenticação

### Registro

```http
POST /auth/register
```

### Login

```http
POST /auth/login
```

**Resposta**

```json
{
  "message": "Login realizado com sucesso!",
  "token": "...",
  "user": {
    "id": "uuid",
    "email": "email@example.com",
    "username": "João Silva"
  }
}
```

> Todas as rotas abaixo exigem:

```
Authorization: Bearer {token}
```

---

# Candidatos

## Criar Candidato + Upload de PDF

```http
POST /candidates
Content-Type: multipart/form-data

pdf: arquivo.pdf
cep: 80010000
```

---

## Listar Candidatos

```http
GET /candidates?page=1&limit=10&name=Maria&search=node
```

---

## Buscar por ID

```http
GET /candidates/:id
```

---

## Atualizar Candidato (dados manuais)

```http
PUT /candidates/:id
Content-Type: application/json

{
  "name": "Maria Silva",
  "email": "maria@email.com",
  "phoneNumber": "(41) 98888-8888"
}
```

---

# Endpoints Relacionados a Arquivos (PDF)

## Atualizar Arquivo do Candidato

(opcional: atualizar dados extraídos)

```http
PUT /candidates/:id/file?updateFromPdf=true
Content-Type: multipart/form-data

pdf: novo.pdf
```

**Query Params**

| Param         | Tipo    | Padrão | Descrição                                      |
| ------------- | ------- | ------ | ---------------------------------------------- |
| updateFromPdf | boolean | false  | Atualiza nome, email, telefone com base no PDF |

**Comportamento**

* Substitui o arquivo anterior
* Remove fisicamente o arquivo antigo (`uploads/`)
* Atualiza campos extraídos apenas se `updateFromPdf=true`
* Se um campo não for detectado no PDF, mantém ou zera corretamente

**Resposta**

```json
{
  "message": "Arquivo atualizado com sucesso",
  "updatedFields": ["filePath", "resumeContent", "name", "email", "phoneNumber"],
  "updatedFromPdf": true,
  "candidate": { ... }
}
```

---

## Atualizar Apenas o Arquivo (sem alterar dados extraídos)

```http
PUT /candidates/:id/file
Content-Type: multipart/form-data

pdf: arquivo_novo.pdf
```

**Resultado**

* Substitui arquivo
* Mantém dados existentes
* Atualiza `fileName` automaticamente

---

## Deletar Candidato

```http
DELETE /candidates/:id
```

**Comportamento**

* Remove do banco
* Remove arquivo físico (`uploads/...pdf`)

---

# Buscas e Paginação

**Resposta de listagem**

```json
{
  "total": 50,
  "page": 1,
  "totalPages": 5,
  "perPage": 10,
  "candidates": []
}
```

---

# Estrutura de Arquivos

```
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── migrations/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   │   ├── pdf/
│   │   ├── viaCep/
│   │   └── files/
│   └── utils/
├── uploads/                # PDFs armazenados
├── .env
├── .env.example
├── app.js
├── server.js
└── package.json
```

---

# Fluxo de Processamento de PDF

1. Upload via multer
2. Extração de texto (`pdf-parse`)
3. Parsing de dados (nome, email, telefone)
4. Sanitização e normalização
5. Atualização no banco
6. Armazenamento do arquivo
7. Remoção do arquivo antigo (se existir)

---

# Parametrização

## `.env.example`

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
JWT_SECRET=alterar_para_um_valor_secreto
PORT=3000
NODE_ENV=development
```

---

# Diferenciais Técnicos

* Repository pattern
* Buscas full-text com índice GIN
* Normalização de dados
* Regex especializado para currículos brasileiros
* Sanitização de caracteres
* Tratamento de PDFs escaneados
* Paginação server-side
* Remoção física de arquivos
* Update seletivo via PDF

---

# Testes

## Upload simples

```bash
curl -X POST http://localhost:3000/candidates \
  -H "Authorization: Bearer {token}" \
  -F "pdf=@curriculo.pdf"
```

## Atualizar arquivo com extração

```bash
curl -X PUT http://localhost:3000/candidates/{id}/file?updateFromPdf=true \
  -H "Authorization: Bearer {token}" \
  -F "pdf=@novo.pdf"
```

---

# Troubleshooting

### "PDF não contém texto selecionável"

Arquivo escaneado. Necessário OCR.

### "CEP inválido"

Enviar somente números.

### "Token inválido"

Realizar login novamente.

---

# Licença

Projeto desenvolvido como parte de um teste técnico.
