import { Router } from 'express';
import { listServices, getServiceBySlug } from '../db.js';

export const servicesRouter = Router();

servicesRouter.get('/', (_req, res) => {
  res.json({ services: listServices() });
});

servicesRouter.get('/:slug', (req, res) => {
  const service = getServiceBySlug(req.params.slug);
  if (!service) return res.status(404).json({ error: 'Serviço não encontrado.' });
  return res.json({ service });
});
