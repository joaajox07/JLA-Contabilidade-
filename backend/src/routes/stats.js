import { Router } from 'express';
import { db } from '../db.js';

// Estatísticas públicas agregadas — só contagens, nenhum dado pessoal.
// Usadas pelos contadores e pelo gráfico da página inicial e do painel.
export const statsRouter = Router();

statsRouter.get('/', (_req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS total FROM contacts').get().total;
  const byService = db.prepare(
    `SELECT s.slug, s.name, COUNT(c.id) AS count
     FROM services s
     LEFT JOIN contacts c ON c.service_id = s.id
     WHERE s.active = 1
     GROUP BY s.id, s.slug, s.name
     ORDER BY s.sort_order ASC`,
  ).all();
  const byStatus = db.prepare(
    'SELECT status, COUNT(*) AS count FROM contacts GROUP BY status',
  ).all();
  const last14Days = db.prepare(
    `SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS count
     FROM contacts
     WHERE created_at >= date('now', '-13 days')
     GROUP BY date ORDER BY date ASC`,
  ).all();
  res.json({ total, byService, byStatus, last14Days });
});
