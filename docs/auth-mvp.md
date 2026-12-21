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

| Item         | `pk`                        | `sk`      | Atributos principais                         |
| ------------ | --------------------------- | --------- | -------------------------------------------- |
| Usuário      | `USER#<userId>`             | `PROFILE` | `name`, `email`, `passwordHash`, `createdAt` |
| E-mail único | `EMAIL#<email-normalizado>` | `EMAIL`   | `userId`                                     |
| Sessão       | `SESSION#<hash-do-id>`      | `SESSION` | `userId`, `createdAt`, `expiresAt`           |

A criação do usuário e do marcador de e-mail deverá usar uma transação com
condição de inexistência. Assim, a unicidade não depende apenas de uma consulta
anterior sujeita a corrida.

## Fluxos planejados

| Endpoint              | Responsabilidade                                     |
| --------------------- | ---------------------------------------------------- |
| `POST /auth/register` | Cria usuário, cria sessão e escreve o cookie         |
| `POST /auth/start`    | Verifica credenciais, cria sessão e escreve o cookie |
| `GET /auth/me`        | Resolve o cookie, a sessão e o usuário atual         |
| `POST /auth/logout`   | Exclui a sessão e limpa o cookie                     |

## Ports

- `UserRepositoryPort`: consulta e criação de usuários;
- `SessionRepositoryPort`: persistência e remoção de sessões;
- `PasswordHasherPort`: hash e verificação de senha;
- `SessionIdGeneratorPort`: geração do ID opaco e de seu hash;
- `ClockPort` e `IdGeneratorPort`: relógio e identidade determinísticos em teste.

`UserRepositoryPort` e `SessionRepositoryPort` possuem adapters em memória e
DynamoDB. O `AuthModule` escolhe a implementação usando
`PERSISTENCE_DRIVER=memory|dynamodb`, sem alterar domínio, casos de uso ou
controllers. Os testes e o desenvolvimento sem identidade AWS usam memória;
produção exige DynamoDB.

O adapter de usuário grava o perfil e o marcador de e-mail em uma única
transação condicional. O adapter de sessão persiste apenas o hash do ID e grava
`expiresAt` como Unix epoch em segundos, formato exigido pelo TTL da tabela.

No MVP, a criação do usuário e a criação da primeira sessão ainda são duas
operações independentes. Se a sessão falhar depois da transação do usuário, o
usuário continuará cadastrado. Um fluxo transacional que envolva usuário e
sessão poderá ser introduzido quando esse requisito justificar uma porta
específica de unidade de trabalho.
