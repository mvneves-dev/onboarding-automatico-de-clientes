> **Aplicação online:** [https://mvneves-dev.github.io/onboarding-automatico-de-clientes/](https://mvneves-dev.github.io/onboarding-automatico-de-clientes/)

﻿# Onboarding Automático de Clientes

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

Aplicação local-first para organizar a entrada de clientes em um serviço, acompanhar checklists por etapa, aprovar comunicações e dar visibilidade às próximas entregas.

## O Problema & A Solução

Após a contratação, briefings, documentos, acessos e aprovações costumam se perder entre mensagens e planilhas. O sistema relaciona clientes a modelos de onboarding, gera itens com responsáveis e prazos, mostra atrasos e mantém mensagens em uma fila de revisão. A equipe pode montar modelos com IA e sincronizar tarefas aprovadas por um webhook ClickUp após revisar a prévia.

## Arquitetura & Decisões Técnicas

- **Local-first:** clientes, itens, mensagens, modelos, respostas e configurações funcionais ficam no `localStorage` sob prefixo próprio; `StorageEvent` atualiza outras abas.
- **Domínio separado da UI:** `src/lib/` concentra tipos, regras de prazo, criação de registros, dados de demonstração e adaptador de IA; `src/telas/` compõe Hoje, Clientes, Ficha, Checklist, Aprovar, Modelos, portal de prévia e Ajustes.
- **TypeScript estrito:** compilação configurada com `strict: true`.
- **IA agnóstica de provedor:** adaptador Chat Completions aceita OpenAI, Groq, OpenRouter ou Ollama. As configurações ficam em Mais > Integrações ou em `VITE_OPENAI_*` no desenvolvimento. Modelos gerados são validados antes de aparecerem para revisão e gravação.
- **Aprovação humana:** boas-vindas e lembretes entram como aguardando aprovação. O envio via WhatsApp abre uma mensagem para revisão; a equipe confirma depois que enviou.
- **ClickUp por webhook:** somente itens aprovados entram na prévia. A chamada externa exige confirmação, carrega chave idempotente e só é marcada localmente depois de resposta bem-sucedida. O endpoint é um adaptador do usuário; não há integração ClickUp nativa embutida.
- **Acesso por convite:** exemplos e instruções orientam a nunca pedir senha, token ou chave aos clientes.

```mermaid
flowchart LR
  E[Equipe] --> H[Hoje e fila de entregas]
  E --> C[Clientes e ficha]
  C --> M[Modelo e checklist por etapas]
  C --> MSG[Fila de mensagens]
  MSG --> REV[Aprovação humana]
  REV --> WA[WhatsApp preparado para revisão]
  M --> IA[Montar modelo com IA]
  IA --> API[API compatível com OpenAI]
  H --> CU[Prévia ClickUp]
  CU --> WH[Webhook configurado e confirmado]
  C --> DB[Adaptador local src/nucleo.ts]
  MSG --> DB
  M --> DB
  DB --> LS[(localStorage)]
  A[Ajustes] --> API
  A --> WH
```

## Funcionalidades & Fluxos Principais

- **Hoje:** visão de clientes ativos, itens que aguardam conferência e situações que exigem atenção.
- **Clientes:** cadastro com empresa, serviço, contato, responsável, data de início e modelo de checklist.
- **Ficha:** progresso, pausa/retomada, conclusão, responsável humano, prazos, histórico e preparação de lembretes.
- **Checklist:** itens por etapa e responsável (cliente/equipe), com prazo e situação de envio/aprovação/ajuste.
- **Aprovar:** revisão e edição de mensagens antes de abrir WhatsApp; o status enviado só é confirmado pela equipe.
- **Modelos:** editor de etapas e itens ou geração assistida por IA, com validação de JSON e revisão antes de salvar.
- **Portal de prévia:** simula a visão do cliente dentro da equipe e registra localmente respostas/solicitações; não é um portal público nem upload externo.
- **Base de respostas:** respostas frequentes para dúvidas no portal de prévia; uma regra fixa orienta solicitações relacionadas a senhas.
- **Integrações:** API Key, Base URL, modelo, teste de conexão e endpoint/token do webhook ClickUp.
- **Dados de exemplo:** carregamento demonstrativo inicial e opção de remover exemplos.

## Stack Tecnológica

| Tecnologia | Papel | Justificativa |
|---|---|---|
| React 18 | Interface | Composição de telas e estado interativo. |
| TypeScript 5.6 | Tipagem | Modelos explícitos para clientes, itens, etapas e mensagens. |
| Vite 5 | Desenvolvimento e build | Servidor local e empacotamento estático. |
| date-fns 3 | Datas | Cálculo de prazos, atrasos e formatação. |
| Lucide React | Ícones | Ícones das ações e navegação. |
| React Router DOM 6 | Dependência disponível | O fluxo atual usa abas controladas por estado React. |
| Recharts 2 | Dependência disponível | Não há visualização Recharts ativa nas telas atuais. |
| clsx e tailwind-merge | Dependências disponíveis | Utilitários não usados diretamente no fluxo atual. |
| Tailwind CSS via CDN | Estilização | Classes utilitárias usadas nas telas sem pipeline CSS local. |

## Estrutura do Projeto

```text
src/
├── App.tsx                    # Navegação e modais de ficha/cadastro
├── main.tsx                   # Entrada React/Vite
├── nucleo.ts                  # localStorage, API de IA e webhook ClickUp
├── components/
│   ├── FilaDeEntrega.tsx      # Fila e sincronização confirmada com prévia
│   ├── MontarModelo.tsx       # Geração assistida de modelos
│   └── ui.tsx                 # Botões, campos, avisos e modais
├── lib/
│   ├── acoes.ts               # Criação de cliente, checklist e mensagens
│   ├── dados.ts               # Coleções, estado e configurações do domínio
│   ├── exemplo.ts             # Dados de demonstração
│   ├── ia.ts                  # Geração e validação de modelo JSON
│   ├── tipos.ts               # Tipos do domínio
│   └── util.ts                # Datas, progresso e textos de mensagem
└── telas/
    ├── Ajustes.tsx            # Configurações de negócio e navegação
    ├── Integracoes.tsx        # Credenciais de IA e webhook ClickUp
    ├── Aprovar.tsx            # Revisar, aprovar e confirmar envios
    ├── Clientes.tsx           # Lista e cadastro
    ├── Ficha.tsx              # Acompanhamento individual
    ├── Hoje.tsx               # Resumo diário
    ├── Modelos.tsx            # Editor de checklists reutilizáveis
    ├── Portal.tsx             # Prévia interna do portal
    └── Respostas.tsx          # Base de respostas frequentes
```

## Como Executar Localmente

Requer Node.js 20 ou superior.

```bash
git clone <URL_DO_REPOSITORIO>
cd onboarding-automatico-de-clientes
npm install
```

Copie `.env.example` para `.env.local` para fornecer configuração de IA durante o desenvolvimento, ou configure em **Mais > Integrações**. A chave guardada no navegador é acessível pelo perfil local; para produção, use um backend para proteger segredos. O webhook ClickUp deve aceitar POST JSON e permitir CORS para a origem do app.

```bash
npm run dev
npm run build
npx tsc --noEmit
```

O build gera `dist/`. Os dados ficam no navegador atual; não existe sincronização multiusuário nem portal público neste modo.

## Roadmap de Evolução

1. Implementar backend autenticado para proteger chaves e hospedar webhooks de entrada.
2. Criar portal público com autenticação, upload seguro e permissões por cliente.
3. Registrar histórico de versões, comentários e dependências de aprovação por item.
4. Adicionar testes automatizados de prazos, transições e chaves de idempotência do ClickUp.

