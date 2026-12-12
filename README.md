# JLA Serviços — Site institucional + API + Banco de dados

Site da **JLA Serviços** (contabilidade e gestão): página institucional em HTML/CSS/JS, API REST em **Node.js + Express** e banco **SQLite** — tudo num só repositório, pronto para rodar localmente e publicar no GitHub.

![Node](https://img.shields.io/badge/Node-%3E%3D22-339933) ![Express](https://img.shields.io/badge/Express-4.x-000000) ![SQLite](https://img.shields.io/badge/SQLite-3-003B57)

## O que tinha de errado no código original (e foi corrigido)

| Problema | Correção |
|---|---|
| O `style.css` era de **outra versão do site**: classes do HTML (`btn-gold`, `btn-outline`, `hero-buttons`, `hero-card`, `about-image`, `differentials`, `contact-info`, `footer-content`, `nav-button`) não existiam no CSS, e ~60% do CSS era código morto (dashboard, blog, login, área do cliente) | CSS reescrito do zero, casando 1:1 com o HTML; CSS morto removido |
| A fonte `Manrope` era usada no CSS mas **nunca carregada**; `Playfair Display` era carregada e nunca usada | Só `DM Sans` + `Playfair Display`, as duas carregadas no HTML |
| A variável `--gold` não existia, então o botão dourado não tinha estilo | `--gold` / `--gold-dark` definidos e usados |
| O formulário **não salvava nada**: só abria o WhatsApp, com número falso fixo no JS (`5500000000000`) | O formulário agora salva o lead no banco via `POST /api/contatos` e só depois oferece o WhatsApp (opcional) |
| Sem campo de e-mail, sem `name` nos inputs, sem validação e sem aceite LGPD | E-mail adicionado, validação no front e no back, checkbox LGPD obrigatório |
| Sem banco de dados, sem API, sem painel | SQLite (`database/schema.sql` + `seed.sql`), API REST (`docs/API.md`) e dashboard interno animado em `frontend/admin.html` (gráficos por serviço/status/dia, cor vermelha abaixo da média e azul acima, atualização automática a cada 30s) |
| Menu mobile sem `aria-expanded`, formulário sem mensagens de erro | Acessibilidade e feedback de envio/sucesso/erro |

## Estrutura

```
jla-servicos/
├── frontend/
│   ├── index.html          # site (HTML corrigido)
│   ├── admin.html          # dashboard interno: gráficos animados, lista leads e muda status
│   ├── css/style.css       # CSS reescrito, sem código morto
│   └── js/script.js        # máscara de telefone, busca serviços e WhatsApp na API, envia o form
├── backend/
│   ├── src/server.js       # Express: API + site estático
│   ├── src/db.js           # SQLite (node:sqlite, sem dependência nativa) + schema/seed
│   ├── src/routes/services.js
│   ├── src/routes/contacts.js   # validação, criação de lead, área interna
│   ├── src/middleware/auth.js   # token X-Admin-Token
│   └── test/contacts.test.js    # testes (node:test)
├── database/
│   ├── schema.sql          # services + contacts, FK, índices, CHECK de status
│   └── seed.sql            # os 7 serviços do site (6 + outro assunto)
├── docs/API.md             # documentação da API com exemplos curl
├── .env.example            # copie para .env (nunca suba o .env)
└── package.json
```

## Design (estilo CUBEevo)

A página inicial segue a estrutura da CUBEevo, adaptada para contabilidade: tipografia gigante **Organize. Planeje. Cresça.**, faixa rolante **FALE COM UM CONTADOR**, contadores animados ao rolar, serviços, processo em 4 passos (Descoberta → Estratégia → Execução → Otimização), case de sucesso, depoimentos automáticos, FAQ e CTA final. O cubo dourado/azul-marinho do hero é a referência ao cubo da CUBEevo, nas cores da JLA.

**Gráficos e regra de cor:** o gráfico da página inicial usa Chart.js e as barras crescem ao aparecer na tela. A cor segue o valor — **abaixo de R$ 20 mil, vermelho; R$ 20–50 mil, azul claro; R$ 50 mil ou mais, azul escuro**. No painel (`admin.html`) a mesma regra vale para leads por serviço: **0–1 = vermelho, 2–4 = azul claro, 5+ = azul escuro**, com atualização automática a cada 30 segundos. Os valores do gráfico da página inicial são de exemplo (`SAMPLE_PERFORMANCE` em `frontend/js/script.js`) — troque pelos números reais da JLA; os contadores 15+ anos / 400+ empresas / 98% também são placeholders, marcados com `TROQUE` no HTML.

## Banco de dados

SQLite, criado automaticamente na primeira execução em `data/jla.db` (não vai para o Git).

- **`services`** — `id, slug (único), name, description, icon, active, sort_order`. O site e a API usam a mesma lista: nada de serviço digitado errado.
- **`contacts`** — `id, name, email, phone (só dígitos), service_id → services.id, message, consent_lgpd, status, source, whatsapp_sent, created_at, updated_at`.
- `status` só aceita `novo | em_atendimento | convertido | arquivado` (CHECK constraint).

Para recriar do zero: `npm run db:reset` (apaga `data/jla.db` e reaplica schema + seed).

## Como rodar

```bash
# 1. Instalar
npm install

# 2. Configurar (obrigatório: WhatsApp real e token do painel)
cp .env.example .env
# edite o .env: WHATSAPP_NUMBER e ADMIN_TOKEN

# 3. Rodar
npm start          # http://localhost:3000
npm run dev        # com reload automático
npm test           # testes do banco
```

Abra `http://localhost:3000`, preencha o formulário e veja o lead em `http://localhost:3000/admin.html` (informe o `ADMIN_TOKEN`).

## Publicar no GitHub

```bash
git init
git add .
git commit -m "feat: site JLA Serviços com API Express e SQLite"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/jla-servicos.git
git push -u origin main
```

> O `.gitignore` já exclui `node_modules/`, `.env` e `data/` (o banco). Confira antes do push: `git status` não pode mostrar `.env` nem `*.db`.

## Antes de usar de verdade — troque os placeholders

| Onde | O que trocar |
|---|---|
| `.env` → `WHATSAPP_NUMBER` | Número real da empresa (só dígitos, com DDI+DDD) |
| `frontend/index.html` | E-mail `contato@jlaservicos.com.br`, telefone `(00) 00000-0000` e endereço |
| `.env` → `ADMIN_TOKEN` | Gere um token aleatório e guarde fora do repositório |
| `database/seed.sql` | Remova/ajuste serviços que a JLA não oferece de fato |

## Próximos passos (não incluídos de propósito)

- Login multiusuário com senha + JWT (hoje é um token compartilhado, suficiente para o painel interno).
- Envio de e-mail automático ao receber um lead (ex.: Nodemailer).
- Deploy: o front pode ir para GitHub Pages/Netlify e a API+SQLite para um VPS/Render/Railway com volume persistente para `data/`.
