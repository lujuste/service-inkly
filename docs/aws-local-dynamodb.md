# Acesso local ao DynamoDB

Use uma identidade IAM exclusiva para desenvolvimento local. Não crie access
keys para o usuário root e não reutilize credenciais administrativas.

## 1. Criar a policy

No Console AWS, acesse **IAM > Policies > Create policy > JSON** e use:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "InklyDevAuthTable",
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:DeleteItem"],
      "Resource": "arn:aws:dynamodb:us-east-1:<ACCOUNT_ID>:table/inkly_DEV"
    }
  ]
}
```

Substitua `<ACCOUNT_ID>` pelo ID da conta. O ARN completo também pode ser
copiado na página de detalhes da tabela `inkly_DEV`. Nome sugerido para a
policy: `inkly-dynamodb-dev-local`.

O DynamoDB autoriza as escritas da transação de usuário pelos comandos
subjacentes `PutItem`; não é necessário liberar `Scan`, `Query`, criação de
tabelas ou alteração de TTL.

## 2. Criar o usuário e a access key

1. Acesse **IAM > Users > Create user**.
2. Use o nome `inkly-api-dev-local` e não habilite acesso ao Console.
3. Anexe somente a policy `inkly-dynamodb-dev-local`.
4. Abra o usuário e acesse **Security credentials > Access keys**.
5. Escolha **Create access key**, revise o aviso da AWS e selecione o caso de
   uso indicado pelo Console para código executado fora da AWS.
6. Copie a access key e a secret access key. A secret aparece uma única vez.

## 3. Preencher o ambiente local

Edite `.env.development.local` sem compartilhar seu conteúdo:

```dotenv
NODE_ENV=development
APP_STAGE=dev

AWS_REGION=us-east-1
DYNAMODB_AUTH_TABLE_NAME=inkly_DEV
PERSISTENCE_DRIVER=dynamodb

AWS_ACCESS_KEY_ID=<SUA_ACCESS_KEY>
AWS_SECRET_ACCESS_KEY=<SUA_SECRET_KEY>
# AWS_SESSION_TOKEN=<SOMENTE_PARA_CREDENCIAL_TEMPORARIA>
```

`AWS_SESSION_TOKEN` deve permanecer comentado para access keys permanentes de
um usuário IAM. O AWS SDK lê essas variáveis pela cadeia padrão de credenciais;
o client não recebe segredos diretamente no código.

Confirme que o arquivo continua ignorado:

```bash
git check-ignore -v .env.development.local
```

## 4. Testar o cadastro

Inicie a API:

```bash
pnpm start:dev
```

Em outro terminal, use um e-mail novo a cada tentativa:

```bash
curl -i \
  -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Local Dynamo Test","email":"local-test+1@example.com","password":"local-test-password"}'
```

Depois do `201 Created`, um Scan no Console deve mostrar três itens:

- `EMAIL#local-test+1@example.com / EMAIL`;
- `USER#<uuid> / PROFILE`;
- `SESSION#<hash> / SESSION`.

Quando não precisar mais da integração local, desative ou exclua a access key
no IAM. Em produção, use uma IAM Role da plataforma e não variáveis com chaves
permanentes.
