# Central QA - Full-stack Playwright

Suíte E2E curta para validar os fluxos críticos com o frontend, backend e PostgreSQL reais. Diferente da suíte rápida do frontend, estes testes não interceptam nem simulam as APIs.

## Cenários de integração

| Cenário | Validações ponta a ponta |
| --- | --- |
| Cadastro, persistência e novo login | Lista real de cargos, disponibilidade de e-mail, cadastro HTTP, armazenamento no PostgreSQL, emissão de token, acesso à tela de projetos, logout e login subsequente com a conta persistida |
| Login de conta existente | Criação inicial pela API real, verificação de e-mail, autenticação real e navegação autenticada |
| E-mail duplicado | Conta existente no PostgreSQL, verificação real de disponibilidade e mensagem da interface |

Os dados de usuário usam e-mails únicos; o banco do ambiente de CI é descartável. A configuração global autentica o administrador inicial e cria o cargo `QA Engineer` pela API protegida, necessário ao cadastro.

## Executar localmente

Requer Docker com Compose, Node.js 22.22.3+ e npm. Os repositórios frontend e backend devem estar lado a lado com esta pasta:

```text
github/
  central-qa-frontend/
  central-qa-backend/
  central-qa-playwright/
```

Instale as dependências e o Chromium:

```bash
npm ci
npm ci --prefix ../central-qa-frontend
npx playwright install chromium
```

Suba PostgreSQL e backend com credenciais de teste descartáveis:

```bash
docker compose -f compose.integration.yml up --detach --build --wait --wait-timeout 180
```

O backend de teste fica em `http://localhost:18080`, isolado de qualquer backend local que já use a porta `8080`. A configuração Playwright inicia o frontend na porta `14200` com um proxy separado apontando para esse backend, sem reutilizar servidores locais já ativos.

Execute build/tipagem/testes e, ao terminar, desligue o ambiente:

```bash
npm --prefix ../central-qa-frontend run build
npm run typecheck
npm run test:e2e
docker compose -f compose.integration.yml down --remove-orphans
```

Para abrir o Chromium visivelmente ou consultar o relatório:

```bash
npm run test:e2e:headed
npm run test:e2e:report
```

O relatório HTML fica em `playwright-report/`; os traces são mantidos para falhas.

## CI entre repositórios

`.github/workflows/integration-e2e.yml` compila o frontend, sobe um PostgreSQL 16 e a imagem real do backend, então executa a suíte sem mocks. O workflow, chamado **Execução Suítes de Regressão E2E**, é acionado depois de cada execução bem-sucedida do workflow `Frontend E2E` do frontend (push, pull request ou execução manual) e após o workflow `CI` do backend terminar com sucesso em um push. Ele testa as revisões exatas que passaram por esses workflows.

Para habilitar os disparos, publique este projeto como `guilhermedemouraf96/central-qa-playwright` e configure um fine-grained token limitado a esse repositório, com **Contents: read and write**, no secret `CENTRAL_QA_INTEGRATION_DISPATCH_TOKEN` dos repositórios frontend e backend. Os workflows de origem são `central-qa-frontend/.github/workflows/notify-integration-e2e.yml` e `central-qa-backend/.github/workflows/notify-integration-e2e.yml`.
