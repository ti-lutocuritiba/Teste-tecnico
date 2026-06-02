# Candidate Resume Portal – Frontend

Aplicação web para gestão de currículos, permitindo que usuários autenticados cadastrem, editem e pesquisem candidatos. Inclui upload de PDF com extração automática de dados, busca por conteúdo, e interface otimizada para uso em ambiente corporativo de Recursos Humanos.

## 1. Objetivo

O sistema foi desenvolvido para facilitar o fluxo de gestão de currículos em operações de RH, centralizando informações, padronizando cadastros e reduzindo retrabalho manual por meio de extração automática de informações.

## 2. Tecnologias

Frontend desenvolvido com:

* React + Vite
* JavaScript/TypeScript
* React Router
* Axios
* TailwindCSS
* shadcn/ui
* Sonner
* Lucide Icons

Infraestrutura e arquitetura:

* SPA
* Consumo de API REST
* Autenticação via JWT

## 3. Funcionalidades

* Login com autenticação JWT
* Listagem paginada de candidatos
* Busca por nome, e-mail e conteúdo do currículo
* Cadastro de candidatos
* Edição de informações existentes
* Upload de PDF com extração automática de dados
* Atualização automática dos dados a partir de um novo PDF
* Exclusão de candidatos
* Logout
* Interceptação automática de sessão expirada
* UX responsiva

## 4. Requisitos

* Node.js versão 18 ou superior
* Backend em execução (API REST compatível)

## 5. Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto:

```
VITE_API_URL=http://localhost:3000
```

Se o backend estiver hospedado em outro endereço, altere conforme necessário.

## 6. Instalação

Instale as dependências:

```
npm install
```

## 7. Executando o projeto

Rodar em modo desenvolvimento:

```
npm run dev
```

Acesse no navegador:

```
http://localhost:5173
```

## 8. Build de produção

Gerar build:

```
npm run build
```

Visualizar build:

```
npm run preview
```

## 9. Estrutura de pastas (simplificada)

```
src/
  components/
  pages/
  services/
  contexts/
  utils/
  hooks/
  assets/
  routes/
  utils/
```

## 10. Autenticação

O projeto utiliza autenticação via JWT com as seguintes características:

* Armazenamento do token no localStorage
* Envio automático do token via Axios
* Interceptação de 401 para logout automático
* Requisição automática do perfil do usuário ao iniciar a aplicação

Exemplo de estrutura esperada no backend:

```
POST /login
GET /me
```

## 11. Integração com API

Endpoints esperados:

* POST /login
* GET /me
* GET /candidates
* POST /candidates
* GET /candidates/:id
* PUT /candidates/:id
* DELETE /candidates/:id
* POST /candidates/:id/file
* DELETE /candidates/:id/file

Os payloads devem ser JSON.

Uploads de PDF devem ser enviados como multipart/form-data.

## 12. Variáveis opcionais

Para uso futuro, caso implemente autenticação social:

```
VITE_GOOGLE_CLIENT_ID=
```

## 13. Usuário de teste (opcional)

Se necessário, definir credenciais de teste:

```
email: admin@example.com
senha: 12345678
```

## 14. Considerações de desenvolvimento

* O frontend assume que a API valida autorização por usuário
* A extração de dados do PDF é feita no backend
* O frontend somente consome e exibe os dados resultantes

## 15. Pontos de melhoria futuros

* Suporte a login com Google OAuth
* Dashboard com métricas e relatórios
* Exportação de dados em CSV
* Atribuição de status ao candidato
* Anexar múltiplos arquivos por candidato

# Licença

Projeto desenvolvido como parte de um teste técnico.