import 'dotenv/config'; // precisa ser o 1º import: db.js lê process.env ao carregar
import express from 'express';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servicesRouter } from './routes/services.js';
import { contactsRouter } from './routes/contacts.js';
import { statsRouter } from './routes/stats.js';
import { markWhatsappSent } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const frontendDir = join(__dirname, '..', '..', 'frontend');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const WHATSAPP_NUMBER = (process.env.WHATSAPP_NUMBER || '').replace(/\D/g, '');

app.use(express.json({ limit: '32kb' }));

// CORS mínimo: só libera outra origem quando configurada no .env.
app.use((req, res, next) => {
  if (process.env.CORS_ORIGIN) res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Token');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'jla-servicos' }));

// O front-end busca daqui o número do WhatsApp — nada de número
// fixo e falso espalhado no JavaScript.
app.get('/api/config', (_req, res) => res.json({ whatsappNumber: WHATSAPP_NUMBER || null }));

app.use('/api/servicos', servicesRouter);
app.use('/api/contatos', contactsRouter);
app.use('/api/stats', statsRouter);

// Registra que o lead foi encaminhado ao WhatsApp (o envio em si
// acontece no navegador do visitante, via wa.me).
app.post('/api/contatos/:id/whatsapp-sent', (req, res) => {
  markWhatsappSent(Number(req.params.id));
  return res.json({ ok: true });
});

// Site estático (front-end corrigido).
app.use(express.static(frontendDir));

app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

app.listen(PORT, () => {
  console.log(`JLA Serviços rodando em http://localhost:${PORT}`);
  console.log(`Banco: ${process.env.DATABASE_PATH || './data/jla.db'}`);
  if (!WHATSAPP_NUMBER) console.warn('Aviso: WHATSAPP_NUMBER não configurado — o botão de WhatsApp ficará inativo.');
});
