# API — JLA Serviços

Base: `http://localhost:3000` (ou a porta do `.env`). Todas as respostas são JSON.

## Públicos (sem token)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/health` | `{ "ok": true }` — checagem rápida |
| GET | `/api/config` | `{ "whatsappNumber": "5511999999999" }` — número do WhatsApp vindo do `.env` |
| GET | `/api/stats` | Contagens agregadas (sem dados pessoais): total, por serviço, por status e últimos 14 dias — alimenta os contadores e gráficos |
| GET | `/api/servicos` | Lista os serviços ativos (tabela `services`) |
| GET | `/api/servicos/:slug` | Um serviço, ex.: `/api/servicos/contabilidade` |
| POST | `/api/contatos` | Cria um lead (é o que o formulário chama) |
| POST | `/api/contatos/:id/whatsapp-sent` | Marca que o lead foi encaminhado ao WhatsApp |

### POST /api/contatos

```bash
curl -X POST http://localhost:3000/api/contatos \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Maria Silva",
    "email": "maria@empresa.com",
    "phone": "(11) 99999-9999",
    "service": "contabilidade",
    "message": "Preciso organizar a contabilidade da minha empresa.",
    "consentLgpd": true
  }'
```

Resposta `201`:

```json
{
  "contact": {
    "id": 1, "name": "Maria Silva", "email": "maria@empresa.com",
    "phone": "11999999999", "service": "contabilidade",
    "serviceName": "Contabilidade", "status": "novo",
    "createdAt": "2026-12-12 20:40:00"
  }
}
```

Validação (resposta `422` com `errors` por campo):

- `name`: 2 a 120 caracteres
- `email`: formato válido
- `phone`: 10 ou 11 dígitos (com DDD); o DDI `55` é aceito e o número é salvo só com dígitos
- `service`: precisa ser um `slug` existente e ativo em `services`
- `message`: até 2000 caracteres
- `consentLgpd`: precisa ser `true` (LGPD)

## Área interna (cabeçalho `X-Admin-Token: <ADMIN_TOKEN>`)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/contatos?page=1&limit=20&status=novo&service=contabilidade` | Lista paginada (máx. 100 por página) |
| GET | `/api/contatos/stats` | Agregados do dashboard: total, hoje, por status, por serviço (inclui zerados) e últimos 7 dias |
| GET | `/api/contatos/:id` | Um contato |
| PATCH | `/api/contatos/:id/status` | Muda o status: `novo`, `em_atendimento`, `convertido`, `arquivado` |

```bash
curl http://localhost:3000/api/contatos?status=novo \
  -H 'X-Admin-Token: SEU_TOKEN'

curl -X PATCH http://localhost:3000/api/contatos/1/status \
  -H 'Content-Type: application/json' \
  -H 'X-Admin-Token: SEU_TOKEN' \
  -d '{"status": "em_atendimento"}'
```

Sem token: `401`. Token errado: `401`. `ADMIN_TOKEN` sem configurar: `503`.

## Erros

| Status | Quando |
|---|---|
| 400 | `status` de filtro/atualização inválido |
| 401 | Falta o token da área interna ou ele está errado |
| 404 | Serviço/contato/rota não encontrado |
| 422 | Validação do formulário (ver `errors`) |
| 500 | Erro interno (ver o log do servidor) |
