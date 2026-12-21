# Arquitetura da API

Este projeto adota arquitetura hexagonal organizada por módulo de negócio. O
objetivo é manter as regras da aplicação independentes de NestJS, HTTP, banco de
dados e serviços externos, permitindo trocar detalhes de infraestrutura sem
reescrever o domínio ou os casos de uso.

## Princípios

- O código é agrupado primeiro por contexto de negócio (`modules/<feature>`) e
  depois por camada.
- As dependências sempre apontam para dentro: `infrastructure -> application ->
  domain`.
- O domínio é TypeScript puro e não conhece framework, protocolo, persistência
  ou variáveis de ambiente.
- Ports são contratos definidos pela aplicação; adapters conectam esses
  contratos ao mundo externo.
- Cada módulo NestJS é o *composition root* da própria feature e é responsável
  por conectar ports, services e adapters.
- `shared` contém somente recursos transversais e estáveis, usados por mais de
  um módulo. Código específico de negócio permanece no módulo proprietário.

## Estrutura de um módulo

```text
src/modules/<feature>/
├── domain/
│   ├── entities/
│   ├── value-objects/
│   ├── errors/
│   └── services/
├── application/
│   ├── dtos/
│   ├── ports/
│   │   ├── in/
│   │   └── out/
│   └── services/
├── infrastructure/
│   └── adapters/
│       ├── in/
│       │   └── http/
│       │       ├── dtos/
│       │       └── presenters/
│       └── out/
└── <feature>.module.ts
```

Pastas sem uma responsabilidade real não precisam ser criadas antecipadamente.
Elas devem aparecer quando a feature exigir aquele tipo de artefato.

### `domain`

Contém o modelo e as regras essenciais do negócio:

- **entities**: objetos com identidade e comportamento;
- **value objects**: conceitos imutáveis validados pelo próprio domínio;
- **errors**: violações de regras do domínio;
- **services**: regras de domínio que envolvem mais de uma entidade ou value
  object e não pertencem naturalmente a apenas um deles.

O domínio não pode importar `@nestjs/*`, controllers, DTOs HTTP, repositories
concretos, ORMs, configurações ou adapters. Entidades devem guardar invariantes,
em vez de funcionar apenas como contêineres de dados.

### `application`

Orquestra os casos de uso. Pode depender do domínio, mas não conhece nenhuma
implementação de infraestrutura.

- **dtos**: entradas dos casos de uso, independentes do transporte;
- **ports/in**: contratos oferecidos pela aplicação aos adapters de entrada;
- **ports/out**: dependências de que os casos de uso precisam, como repository,
  clock, fila, storage ou cliente externo;
- **services**: implementações dos casos de uso. Coordenam o domínio e os ports
  de saída, mas não contêm detalhes de HTTP ou persistência.

Um service de aplicação deve representar uma ação de negócio, por exemplo
`CreateUserService` ou `SayHelloService`, e implementar um port de entrada. Ele
não deve se transformar em uma classe genérica com todos os comportamentos da
feature.

Por convenção deste projeto, um use case ou application service retorna uma
entidade de domínio. O adapter de entrada transforma essa entidade em um DTO do
protocolo; a entidade nunca é serializada diretamente na resposta.

### `infrastructure`

Contém os detalhes que podem mudar por tecnologia ou mecanismo de entrega.

- **adapters/in/http**: controllers, DTOs HTTP, pipes e presenters;
- **adapters/out**: repositories concretos, gateways, produtores de eventos,
  clientes de APIs e integrações com configuração.

O adapter de entrada converte dados externos para o DTO da aplicação. O adapter
de saída implementa um port de saída. Nenhum deles deve concentrar regra de
negócio.

### `<feature>.module.ts`

É o *composition root* da feature. O módulo registra controllers e providers,
liga tokens aos adapters concretos e constrói os services de aplicação. Outros
módulos importam apenas esse módulo ou os providers que ele exporta
explicitamente.

Como interfaces TypeScript não existem em runtime, ports injetados pelo NestJS
precisam de um token que exista em runtime. Neste projeto, usamos classes
abstratas como contrato e token ao mesmo tempo:

```ts
export abstract class ClockPort {
  abstract now(): Date;
}
```

Um `Symbol` também é uma opção válida quando for importante separar o contrato
TypeScript do token de injeção.

Para manter application sem decorators do NestJS, o módulo pode construir o
service com uma factory:

```ts
{
  provide: SayHelloUseCase,
  useFactory: (clock: ClockPort, idGenerator: IdGeneratorPort) =>
    new SayHelloService(clock, idGenerator),
  inject: [ClockPort, IdGeneratorPort],
}
```

## Fluxo de uma requisição

```text
HTTP request
    ↓
Controller (adapter de entrada)
    ↓ mapeia HTTP DTO → application DTO
Port de entrada
    ↓
Service de aplicação / caso de uso
    ↓ aplica regras por meio do domínio
Port de saída (quando necessário)
    ↓
Adapter de saída (banco, API, fila, configuração...)
    ↓ retorna dados para o caso de uso
Entidade de domínio
    ↓ presenter mapeia para HTTP response DTO
HTTP response
```

O controller conhece o port de entrada, nunca o adapter de saída. O caso de uso
conhece apenas o contrato do port de saída, nunca sua implementação.

## Regras de imports

| Origem | Pode importar | Não pode importar |
| --- | --- | --- |
| `domain` | próprio domínio e `shared/domain` | `application`, `infrastructure`, NestJS |
| `application` | `domain`, seus ports/DTOs e shared compatível | adapters, controllers, ORM, HTTP |
| `infrastructure` | `application`, `domain`, NestJS e bibliotecas externas | internals de outro módulo |
| `<feature>.module.ts` | todas as camadas da própria feature | internals de outra feature |
| `shared` | apenas camadas internas compatíveis | regras específicas de uma feature |

Regras adicionais:

- Não usar caminhos que atravessem a estrutura interna de outro módulo. Quando
  dois módulos precisarem colaborar, expor um port público ou evento.
- Não importar um adapter concreto em um service de aplicação.
- Não retornar response DTO a partir de use cases ou application services.
- Não devolver entidades de domínio diretamente pelo controller.
- Não lançar exceções HTTP no domínio ou na aplicação. A infraestrutura traduz
  erros de domínio/aplicação para o protocolo apropriado.
- Evitar dependências circulares. `forwardRef` não deve ser usado para esconder
  acoplamento entre contextos.

### Aliases de importação

- `@modules/*` aponta para `src/modules/*`;
- `@shared/*` aponta para `src/shared/*`.

Use aliases para atravessar camadas profundas ou acessar `shared`. Mantenha
imports relativos para arquivos próximos, como `./dtos/...` e `../errors/...`,
pois eles deixam a coesão local explícita. O build deve continuar usando
`nest build`, que reescreve os aliases para caminhos relativos no `dist`; Jest
possui mapeamentos equivalentes nas configurações unitária e E2E.

## DTOs e fronteiras

Existem DTOs diferentes porque cada fronteira pode mudar por motivos diferentes:

1. **HTTP DTO** (`infrastructure/adapters/in/http/dtos`): descreve query, params,
   headers, body e response HTTP. Pode usar decorators de validação ou Swagger.
2. **Application DTO** (`application/dtos`): representa a entrada ou saída do
   caso de uso sem decorators de framework.
3. **Modelo de domínio** (`domain`): protege invariantes e oferece comportamento;
   não é um DTO.
4. **Modelo de persistência** (no adapter de saída): segue o banco ou ORM e deve
   ser mapeado para o domínio.

O mapeamento explícito entre esses formatos evita que uma mudança no contrato
HTTP ou no schema do banco contamine o núcleo da aplicação. DTOs só devem ficar
em `shared` quando o contrato for genuinamente transversal, como paginação ou um
envelope padronizado de resposta.

Schemas Zod usados para validar body, query ou params pertencem ao DTO HTTP. O
tipo do request deve ser inferido do schema para que validação e tipagem tenham
uma única fonte de verdade. O `ZodValidationPipe` compartilhado executa o schema
na borda; schemas Zod não devem entrar em `application` ou `domain`. Credenciais
como senha são valores opacos: não transformar, normalizar ou incluir o valor
recebido em mensagens de erro.

## Services

Há dois tipos de service, com responsabilidades distintas:

- **Domain service**: regra de negócio pura que não pertence a uma entidade
  específica. Recebe e devolve objetos do domínio e não executa I/O.
- **Application service**: implementa um caso de uso, controla o fluxo, chama o
  domínio e coordena ports de saída.

Services não devem ser usados como pasta genérica para helpers. Funções puras e
transversais podem ficar em `shared/helpers`; comportamentos específicos ficam
no módulo e na camada que os utiliza.

## Shared

A estrutura compartilhada pode crescer conforme necessidades reais:

```text
src/shared/
├── config/
├── domain/
│   └── errors/
├── application/
│   └── ports/
├── infrastructure/
│   ├── adapters/
│   └── http/
│       ├── dtos/
│       ├── filters/
│       └── interceptors/
├── helpers/
├── shared.module.ts
└── types/
```

Antes de mover algo para `shared`, verificar se ele:

- é usado ou será imediatamente usado por mais de um módulo;
- não expressa regra de uma feature específica;
- tem contrato estável e nome independente de contexto;
- respeita a direção de dependências entre as camadas.

Duplicação pequena e local é preferível a uma abstração compartilhada prematura.

## Client HTTP compartilhado

O `HttpClientPort` oferece um contrato neutro para requisições externas. A
implementação atual usa Axios, mas nenhum tipo do Axios atravessa a fronteira do
adapter. Timeout e limites de request/response são definidos na configuração da
aplicação e podem ser sobrescritos por requisição quando necessário.

Um caso de uso não deve depender do client HTTP para expressar uma integração de
negócio. O módulo consumidor define um port específico e o adapter externo usa o
client compartilhado:

```text
Application service
    ↓ depende de
Port específico do módulo (ex.: UserRepositoryPort)
    ↓ implementado por
Adapter externo do módulo
    ↓ usa
HttpClientPort
    ↓ implementado por
AxiosHttpClientAdapter
```

A URL base e credenciais de cada provedor pertencem à configuração do módulo
consumidor, não à configuração genérica do client. Não adicionar token de
autorização ou retry global: isso pode enviar credenciais ao host errado ou
repetir operações `POST` não idempotentes. Erros são normalizados sem manter o
request original ou o `AxiosError`, evitando reter senha e tokens na cadeia de
erros.

## Estratégia de testes

Os testes acompanham as fronteiras da arquitetura:

- **domain unitário**: entidades, value objects, domain services e erros, sem
  NestJS e sem mocks de infraestrutura;
- **application unitário**: cada caso de uso com fakes ou mocks dos ports de
  saída;
- **adapter unitário/integração**: mapeamento do controller, repository, gateway
  e integrações com recursos reais ou ambientes controlados;
- **E2E**: aplicação NestJS completa, rota, status, validação e contrato de
  resposta.

Convenção sugerida:

```text
src/modules/<feature>/**/*.spec.ts   # testes unitários junto ao código
test/<feature>.e2e-spec.ts           # testes da API completa
test/doubles/                        # fakes compartilhados apenas por testes
```

Priorizar testes unitários para regras e casos de uso. Os testes E2E devem
cobrir os fluxos públicos essenciais sem repetir todas as combinações já
validadas em unidades menores. Cada correção de bug deve incluir um teste que
reproduza a falha.

## Checklist para criar um novo módulo

1. Definir o limite da feature e seu vocabulário; evitar nomes técnicos como
   `utils` ou `manager`.
2. Criar `src/modules/<feature>/domain` com as entidades, value objects, erros e
   regras necessárias, sem imports de framework.
3. Descrever cada operação pública em um port de entrada em
   `application/ports/in`.
4. Criar os DTOs de entrada e saída do caso de uso em `application/dtos`.
5. Identificar todo I/O necessário e definir contratos mínimos em
   `application/ports/out`.
6. Implementar um application service por caso de uso relevante.
7. Escrever testes unitários do domínio e do caso de uso usando fakes dos ports.
8. Criar o adapter de entrada em `infrastructure/adapters/in/http`, com DTOs e
   mapeamentos HTTP próprios.
9. Implementar os adapters de saída em `infrastructure/adapters/out` e testar
   seus mapeamentos/integrações.
10. Criar `<feature>.module.ts`, declarar tokens e conectar ports, services e
    adapters.
11. Importar o novo módulo em `AppModule`; exportar somente o que outro contexto
    realmente precisar.
12. Adicionar teste E2E para o fluxo público principal e para os erros HTTP mais
    importantes.
13. Executar formatação, lint, testes unitários, E2E e build.
14. Revisar imports: nenhum domínio conhece framework e nenhum caso de uso
    conhece implementação concreta.
15. Atualizar documentação pública da API e decisões arquiteturais quando o
    módulo introduzir um padrão novo.

Este padrão deve ser aplicado de forma consistente, mas sem criar camadas
artificiais. A arquitetura serve para tornar limites e dependências explícitos;
ela não exige um arquivo ou interface sem responsabilidade concreta.
