# Inkly Server

API em NestJS e TypeScript estruturada com arquitetura hexagonal (ports and adapters).

## Requisitos

- Node.js 20 ou superior
- pnpm

## Instalação

```bash
pnpm install
cp .env.example .env
```

## Execução

Crie a configuração local a partir do exemplo:

```bash
cp .env.example .env.development.local
```

O Nest carrega primeiro `.env.<NODE_ENV>.local` e usa `.env` como fallback. Em
desenvolvimento, a configuração esperada para o DynamoDB é:

```dotenv
APP_STAGE=dev
AWS_REGION=us-east-1
DYNAMODB_AUTH_TABLE_NAME=inkly_DEV
PERSISTENCE_DRIVER=memory
```

Use `PERSISTENCE_DRIVER=memory` enquanto o processo local não possuir uma
identidade AWS. Quando houver credenciais temporárias, um profile separado ou
uma IAM Role no ambiente de execução, altere para
`PERSISTENCE_DRIVER=dynamodb`. Nunca salve `AWS_ACCESS_KEY_ID`,
`AWS_SECRET_ACCESS_KEY` ou `AWS_SESSION_TOKEN` nos arquivos do projeto.

Para testar o adapter real localmente, siga o guia
[Acesso local ao DynamoDB](docs/aws-local-dynamodb.md). As credenciais devem
existir apenas em `.env.development.local`, que é ignorado pelo Git.

Em produção, use `.env.production.example` apenas como referência e forneça
as variáveis pela plataforma. A validação impede `development` de acessar uma
tabela `_PROD` e exige `NODE_ENV=production`, `APP_STAGE=prod` e uma tabela com
sufixo `_PROD` em conjunto. Produção também exige
`PERSISTENCE_DRIVER=dynamodb`.

```bash
# desenvolvimento com recarregamento automático
pnpm start:dev

# build de produção
pnpm build
pnpm start:prod
```

## Qualidade e testes

```bash
# gate completo: formato, lint, tipos, cobertura, build e E2E
pnpm check:all

# comandos isolados
pnpm test        # unitários
pnpm test:cov    # unitários com cobertura mínima de 80%
pnpm test:e2e    # contrato HTTP completo
```

## Hello API

Com o servidor em execução:

```http
GET /api/v1/hello?name=Lucas
```

Sem `name`, o endpoint usa `Mundo` como destinatário.

Exemplo de resposta:

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "recipient": "Lucas",
    "message": "Olá, Lucas!",
    "createdAt": "2026-12-19T12:00:00.000Z"
  }
}
```

## Cadastro

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Lucas",
  "email": "lucas@example.com",
  "password": "uma-senha-segura"
}
```

O cadastro cria uma sessão opaca e envia seu ID somente no cookie
`inkly_session`, com `HttpOnly` e `SameSite=Lax`. A resposta JSON não expõe a
senha, seu hash nem o ID da sessão.

## Login

```http
POST /api/v1/auth/start
Content-Type: application/json

{
  "email": "lucas@example.com",
  "password": "uma-senha-segura"
}
```

O login valida as credenciais e substitui o cookie `inkly_session` por uma nova
sessão opaca. E-mail inexistente e senha incorreta produzem a mesma resposta,
sem revelar se o usuário está cadastrado.

## Estrutura

```text
src/
├── modules/
│   └── hello/
│       ├── domain/          # regras e modelos de negócio
│       ├── application/     # casos de uso e ports
│       ├── infrastructure/  # adapters HTTP e integrações
│       └── hello.module.ts  # composition root do módulo
├── shared/                  # recursos realmente compartilhados
├── app.module.ts            # composition root da aplicação
└── main.ts                  # bootstrap HTTP
```

As regras de dependência, convenções e o guia para criar novos módulos estão em [docs/architecture.md](docs/architecture.md).
