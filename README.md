# JLA Serviços — Organize. Planeje. Cresça.

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D22-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/Chart.js-4.x-FF6384?logo=chart.js&logoColor=white" alt="Chart.js">
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="Licença MIT">
</p>

> Site institucional da **JLA Serviços** com API REST em Node.js + Express e banco SQLite — contabilidade, gestão fiscal e painel de leads com gráficos animados.

Um projeto full-stack completo para um escritório de contabilidade: o visitante conhece os serviços e envia uma solicitação pelo formulário, o lead é validado e salvo no banco de dados, e a equipe acompanha tudo em um dashboard interno com gráficos ao vivo.

**Links:** [Repositório](https://github.com/joaajox07/JLA-Contabilidade-) · [Documentação da API](docs/API.md)

---

## ✨ Funcionalidades

| Área | O que faz |
|---|---|
| **Site** | Hero animado estilo CUBEevo, faixa rolante, contadores, serviços, processo em 4 passos, case, depoimentos automáticos, FAQ e formulário de contato |
| **Formulário** | Validação no front e no back, máscara de telefone, aceite LGPD obrigatório e encaminhamento opcional para o WhatsApp |
| **API REST** | Serviços, criação e gestão de leads, estatísticas agregadas e saúde do servidor |
| **Banco de dados** | SQLite com `services` e `contacts`, chave estrangeira, índices e `CHECK` de status |
| **Dashboard** | KPIs animados, gráficos por serviço e por status, lista de leads, mudança de status e atualização automática a cada 30 segundos |

## 🎨 Design

Inspirado na estrutura da [CUBEevo](https://www.cubeevo.com/): tipografia gigante, marquee, contadores e processo em 4 passos — adaptado para contabilidade, nas cores azul-marinho e dourado da JLA.

**Regra de cor dos gráficos** — valor baixo em vermelho, valor alto em azul vivo:

| Local | Baixo 🔴 | Médio 🔵 | Alto 🔵 |
|---|---|---|---|
| Página inicial | abaixo de R$ 20 mil | R$ 20–50 mil (azul claro) | R$ 50 mil ou mais (azul escuro) |
| Dashboard | 0–1 lead | 2–4 leads (azul claro) | 5+ leads (azul escuro) |

> Os valores do gráfico da página inicial e os contadores 15+ anos / 400+ empresas / 98% são exemplos para mostrar o visual — troque pelos números reais da JLA antes de publicar.

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | HTML5, CSS3, JavaScript, Chart.js |
| Back-end | Node.js (≥ 22), Express 4 |
| Banco de dados | SQLite (`node:sqlite`, sem dependência nativa) |
| Testes | `node:test` (nativo) |
| Ferramentas | Git, dotenv, npm |

## 🚀 Como rodar

```bash
# 1. Instalar as dependências
npm install

# 2. Criar o arquivo de configuração
cp .env.example .env
# Edite o .env: WHATSAPP_NUMBER e ADMIN_TOKEN

# 3. Iniciar o servidor
npm start          # http://localhost:3000
```

| Comando | Descrição |
|---|---|
| `npm start` | Inicia o servidor em `http://localhost:3000` |
| `npm run dev` | Inicia com reload automático |
| `npm test` | Roda os testes do banco de dados |
| `npm run db:reset` | Recria o banco do zero (schema + seed) |

Depois de rodar, preencha o formulário em `http://localhost:3000` e veja o lead em `http://localhost:3000/admin.html`, informando o `ADMIN_TOKEN`.

## ⚙️ Configuração (`.env`)

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta do servidor | `3000` |
| `DATABASE_PATH` | Caminho do banco SQLite | `./data/jla.db` |
| `WHATSAPP_NUMBER` | WhatsApp da empresa, só dígitos (DDI + DDD) | `5561994599637` |
| `ADMIN_TOKEN` | Token do painel interno (`X-Admin-Token`) | Gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `CORS_ORIGIN` | Origem permitida (vazio = mesma origem) | — |

> Nunca suba o `.env` para o GitHub — ele já está no `.gitignore`.

## 🔌 API

Documentação completa com exemplos `curl` em **[docs/API.md](docs/API.md)**.

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Checagem rápida do servidor |
| `GET` | `/api/config` | Número do WhatsApp (do `.env`) |
| `GET` | `/api/servicos` | Lista os serviços ativos |
| `GET` | `/api/servicos/:slug` | Um serviço |
| `POST` | `/api/contatos` | Cria um lead (validação completa) |
| `GET` | `/api/stats` | Contagens agregadas (sem dados pessoais) |
| `GET` | `/api/contatos` | Lista leads — *requer `X-Admin-Token`* |
| `PATCH` | `/api/contatos/:id/status` | Muda o status — *requer `X-Admin-Token`* |

## 🗄️ Banco de dados

Criado automaticamente na primeira execução em `data/jla.db` (não vai para o Git).

```text
services  ──< contacts
  id            id
  slug          name, email, phone (só dígitos)
  name          service_id → services.id
  description   message, consent_lgpd
  icon          status: novo | em_atendimento | convertido | arquivado
  active        created_at, updated_at
```

- **`services`** — a lista única de serviços usada pelo site e pela API.
- **`contacts`** — os leads do formulário, com aceite LGPD registrado.
- Schema em `database/schema.sql` e dados iniciais em `database/seed.sql`.

## 📁 Estrutura

```text
jla-servicos/
├── frontend/
│   ├── index.html          # Site
│   ├── admin.html          # Dashboard interno
│   ├── css/style.css
│   └── js/script.js
├── backend/
│   ├── src/
│   │   ├── server.js       # Express: API + site estático
│   │   ├── db.js           # SQLite + schema/seed
│   │   ├── routes/         # services, contacts, stats
│   │   └── middleware/auth.js
│   └── test/contacts.test.js
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/API.md
├── .env.example
└── package.json
```

## 🗺️ Próximos passos

- [ ] Login multiusuário com senha + JWT (hoje é um token compartilhado)
- [ ] Envio de e-mail automático ao receber um lead
- [ ] Deploy com volume persistente para `data/jla.db`

## 👤 Autor

**João** — [github.com/joaajox07](https://github.com/joaajox07)

## 📄 Licença

Este projeto está sob a licença MIT.
