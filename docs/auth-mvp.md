# Autenticação do MVP

## Decisões

- A autenticação usa sessão server-side, sem JWT no frontend.
- O navegador receberá apenas um ID opaco em cookie `HttpOnly`, `Secure` e
  `SameSite=Lax`.
- Somente o SHA-256 desse ID será persistido. O ID cru existe apenas durante a
  criação da sessão e no cookie.
- Senhas serão persistidas somente após hash com Argon2id.
- Usuários e sessões serão armazenados no DynamoDB em modo on-demand. Sessões
  usarão TTL no atributo `expiresAt`.

## Modelo da tabela

| Item | `pk` | `sk` | Atributos principais |
| --- | --- | --- | --- |
| Usuário | `USER#<userId>` | `PROFILE` | `name`, `email`, `passwordHash`, `createdAt` |
| E-mail único | `EMAIL#<email-normalizado>` | `EMAIL` | `userId` |
| Sessão | `SESSION#<hash-do-id>` | `SESSION` | `userId`, `createdAt`, `expiresAt` |

A criação do usuário e do marcador de e-mail deverá usar uma transação com
condição de inexistência. Assim, a unicidade não depende apenas de uma consulta
anterior sujeita a corrida.

## Fluxos planejados

| Endpoint | Responsabilidade |
| --- | --- |
| `POST /auth/register` | Cria usuário, cria sessão e escreve o cookie |
| `POST /auth/start` | Verifica credenciais, cria sessão e escreve o cookie |
| `GET /auth/me` | Resolve o cookie, a sessão e o usuário atual |
| `POST /auth/logout` | Exclui a sessão e limpa o cookie |

## Ports

- `UserRepositoryPort`: consulta e criação de usuários;
- `SessionRepositoryPort`: persistência e remoção de sessões;
- `PasswordHasherPort`: hash e verificação de senha;
- `SessionIdGeneratorPort`: geração do ID opaco e de seu hash;
- `ClockPort` e `IdGeneratorPort`: relógio e identidade determinísticos em teste.

Nesta fase, `UserRepositoryPort` e `SessionRepositoryPort` usam adapters em
memória. O hash de senha usa Argon2id e o ID opaco usa `node:crypto`. O
`AuthModule` liga esses adapters ao `RegisterService` e ao `AuthStartService`,
expondo `POST /auth/register` e `POST /auth/start`.

Os adapters DynamoDB substituirão os repositórios em memória no `AuthModule`
sem alterar o domínio, o caso de uso ou o controller.
