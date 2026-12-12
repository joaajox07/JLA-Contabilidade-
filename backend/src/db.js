import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..', '..');

const databasePath = process.env.DATABASE_PATH || './data/jla.db';

// :memory: não precisa de diretório; qualquer outro caminho, sim.
if (databasePath !== ':memory:') {
  mkdirSync(dirname(join(projectRoot, databasePath)), { recursive: true });
}

const dbPath = databasePath === ':memory:'
  ? ':memory:'
  : join(projectRoot, databasePath);

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');
db.exec('PRAGMA journal_mode = WAL');

const schema = readFileSync(join(projectRoot, 'database', 'schema.sql'), 'utf8');
const seed = readFileSync(join(projectRoot, 'database', 'seed.sql'), 'utf8');
db.exec(schema);
db.exec(seed);

export function getServiceBySlug(slug) {
  return db.prepare(
    'SELECT id, slug, name, description, icon FROM services WHERE slug = ? AND active = 1',
  ).get(slug);
}

export function listServices() {
  return db.prepare(
    'SELECT id, slug, name, description, icon FROM services WHERE active = 1 ORDER BY sort_order ASC',
  ).all();
}

export function createContact({ name, email, phone, serviceId, message, consentLgpd }) {
  const result = db.prepare(
    `INSERT INTO contacts (name, email, phone, service_id, message, consent_lgpd)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(name, email, phone, serviceId, message, consentLgpd ? 1 : 0);
  return getContactById(Number(result.lastInsertRowid));
}

export function getContactById(id) {
  return db.prepare(
    `SELECT c.id, c.name, c.email, c.phone, c.message, c.status, c.source,
            c.consent_lgpd AS consentLgpd, c.whatsapp_sent AS whatsappSent,
            c.created_at AS createdAt, c.updated_at AS updatedAt,
            s.slug AS service, s.name AS serviceName
     FROM contacts c
     LEFT JOIN services s ON s.id = c.service_id
     WHERE c.id = ?`,
  ).get(id);
}

export function listContacts({ status, service, limit, offset }) {
  const where = [];
  const params = [];
  if (status) { where.push('c.status = ?'); params.push(status); }
  if (service) { where.push('s.slug = ?'); params.push(service); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(
    `SELECT COUNT(*) AS total FROM contacts c
     LEFT JOIN services s ON s.id = c.service_id ${whereSql}`,
  ).get(...params).total;

  const rows = db.prepare(
    `SELECT c.id, c.name, c.email, c.phone, c.message, c.status, c.source,
            c.created_at AS createdAt, c.updated_at AS updatedAt,
            s.slug AS service, s.name AS serviceName
     FROM contacts c
     LEFT JOIN services s ON s.id = c.service_id
     ${whereSql}
     ORDER BY c.created_at DESC, c.id DESC
     LIMIT ? OFFSET ?`,
  ).all(...params, limit, offset);

  return { total, rows };
}

export function updateContactStatus(id, status) {
  const result = db.prepare(
    "UPDATE contacts SET status = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(status, id);
  return result.changes > 0 ? getContactById(id) : null;
}

// Agregados do dashboard interno. Inclui serviços/status zerados para o
// gráfico mostrar também o que está baixo, e não só o que já tem lead.
export function getContactStats() {
  const totals = db.prepare(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN date(created_at, 'localtime') = date('now', 'localtime')
                     THEN 1 ELSE 0 END) AS today
     FROM contacts`,
  ).get();

  const byStatus = db.prepare(
    'SELECT status, COUNT(*) AS total FROM contacts GROUP BY status',
  ).all();

  const byService = db.prepare(
    `SELECT s.slug, s.name, COUNT(c.id) AS total
     FROM services s
     LEFT JOIN contacts c ON c.service_id = s.id
     WHERE s.active = 1
     GROUP BY s.id
     ORDER BY total DESC, s.sort_order ASC`,
  ).all();

  const last7Days = db.prepare(
    `SELECT date(created_at, 'localtime') AS day, COUNT(*) AS total
     FROM contacts
     WHERE date(created_at, 'localtime') >= date('now', 'localtime', '-6 days')
     GROUP BY day
     ORDER BY day ASC`,
  ).all();

  return {
    total: totals.total,
    today: totals.today ?? 0,
    byStatus,
    byService,
    last7Days,
  };
}

export function markWhatsappSent(id) {
  db.prepare('UPDATE contacts SET whatsapp_sent = 1 WHERE id = ?').run(id);
}
