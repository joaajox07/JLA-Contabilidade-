-- JLA Serviços — schema do banco de dados (SQLite)
-- Aplicado automaticamente na primeira inicialização do servidor
-- (backend/src/db.js) e também pode ser aplicado manualmente:
--   sqlite3 data/jla.db < database/schema.sql
--
-- Decisões de modelagem:
-- * services é uma tabela própria (e não um texto livre em contacts)
--   para o site e a API sempre usarem a mesma lista de serviços,
--   sem erro de digitação e sem serviço inexistente.
-- * contacts.service_id é FK para services.id (ON DELETE SET NULL):
--   apagar um serviço não apaga o histórico de contatos.
-- * phone é guardado só com dígitos (normalizado na API), para
--   busca e integração com WhatsApp não dependerem da formatação.
-- * consent_lgpd registra o aceite da LGPD no momento do envio.
-- * status tem CHECK constraint: só aceita os 4 valores do fluxo.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS services (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    description TEXT NOT NULL,
    icon        TEXT NOT NULL DEFAULT '▤',
    active      INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    sort_order  INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contacts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL,
    phone         TEXT NOT NULL,
    service_id    INTEGER REFERENCES services(id) ON DELETE SET NULL,
    message       TEXT NOT NULL DEFAULT '',
    consent_lgpd  INTEGER NOT NULL DEFAULT 0 CHECK (consent_lgpd IN (0, 1)),
    status        TEXT NOT NULL DEFAULT 'novo'
                  CHECK (status IN ('novo', 'em_atendimento', 'convertido', 'arquivado')),
    source        TEXT NOT NULL DEFAULT 'site',
    whatsapp_sent INTEGER NOT NULL DEFAULT 0 CHECK (whatsapp_sent IN (0, 1)),
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contacts_status     ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_contacts_service_id ON contacts(service_id);
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at DESC);
