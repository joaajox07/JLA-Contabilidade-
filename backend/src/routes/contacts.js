import { Router } from 'express';
import {
  createContact, getContactById, getContactStats, getServiceBySlug,
  listContacts, updateContactStatus,
} from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

export const contactsRouter = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATUSES = ['novo', 'em_atendimento', 'convertido', 'arquivado'];

function normalizePhone(raw) {
  return String(raw ?? '').replace(/\D/g, '');
}

function validateContact(body) {
  const errors = {};
  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const phone = normalizePhone(body?.phone);
  const service = String(body?.service ?? '').trim();
  const message = String(body?.message ?? '').trim();

  if (name.length < 2 || name.length > 120) errors.name = 'Informe seu nome (2 a 120 caracteres).';
  if (!EMAIL_RE.test(email)) errors.email = 'Informe um e-mail válido.';
  // Telefone brasileiro: 10 ou 11 dígitos, ou 12/13 com DDI 55.
  if (!/^(55)?\d{10,11}$/.test(phone)) errors.phone = 'Informe um telefone válido com DDD.';
  if (!service) errors.service = 'Selecione um serviço.';
  else if (!getServiceBySlug(service)) errors.service = 'Serviço inválido.';
  if (message.length > 2000) errors.message = 'A mensagem deve ter no máximo 2000 caracteres.';
  if (body?.consentLgpd !== true) errors.consentLgpd = 'É necessário aceitar o uso dos dados para contato (LGPD).';

  return { errors, data: { name, email, phone, service, message } };
}

// POST /api/contatos — público, é o que o formulário do site chama.
contactsRouter.post('/', (req, res) => {
  const { errors, data } = validateContact(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ error: 'Dados inválidos.', errors });
  }
  const service = getServiceBySlug(data.service);
  const contact = createContact({
    ...data,
    serviceId: service.id,
    consentLgpd: true,
  });
  return res.status(201).json({ contact });
});

// A partir daqui, só área interna (token no cabeçalho X-Admin-Token).
contactsRouter.use(requireAdmin);

contactsRouter.get('/', (req, res) => {
  const { status, service } = req.query;
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ error: 'status inválido.' });
  }
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const { total, rows } = listContacts({
    status, service, limit, offset: (page - 1) * limit,
  });
  return res.json({ total, page, limit, contacts: rows });
});

// Antes de /:id, senão "stats" seria lido como id.
contactsRouter.get('/stats', (req, res) => {
  return res.json({ stats: getContactStats() });
});

contactsRouter.get('/:id', (req, res) => {
  const contact = getContactById(Number(req.params.id));
  if (!contact) return res.status(404).json({ error: 'Contato não encontrado.' });
  return res.json({ contact });
});

contactsRouter.patch('/:id/status', (req, res) => {
  if (!STATUSES.includes(req.body?.status)) {
    return res.status(400).json({ error: 'status inválido.', valid: STATUSES });
  }
  const contact = updateContactStatus(Number(req.params.id), req.body.status);
  if (!contact) return res.status(404).json({ error: 'Contato não encontrado.' });
  return res.json({ contact });
});
