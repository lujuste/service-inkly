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
