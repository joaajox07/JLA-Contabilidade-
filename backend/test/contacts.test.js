import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATABASE_PATH = ':memory:';
const { db, listServices, createContact, getContactById, getContactStats, updateContactStatus } = await import('../src/db.js');

test('seed cria os 7 serviços (6 + outro assunto)', () => {
  assert.equal(listServices().length, 7);
  assert.equal(listServices()[0].slug, 'contabilidade');
});

test('cria contato ligado a um serviço e atualiza o status', () => {
  const service = listServices()[0];
  const contact = createContact({
    name: 'Maria Silva', email: 'maria@empresa.com', phone: '11999999999',
    serviceId: service.id, message: 'Preciso de contabilidade.', consentLgpd: true,
  });
  assert.equal(contact.status, 'novo');
  assert.equal(contact.service, 'contabilidade');
  assert.equal(getContactById(contact.id).name, 'Maria Silva');

  const updated = updateContactStatus(contact.id, 'convertido');
  assert.equal(updated.status, 'convertido');
});

test('FK impede contato com serviço inexistente', () => {
  assert.throws(() => createContact({
    name: 'X', email: 'x@x.com', phone: '11999999999',
    serviceId: 99999, message: '', consentLgpd: true,
  }));
  db.prepare("DELETE FROM contacts WHERE name = 'X'").run();
});

test('stats do dashboard incluem serviços e status zerados', () => {
  const stats = getContactStats();
  assert.equal(stats.byService.length, 7);
  assert.ok(stats.total >= 1);
  assert.ok(stats.byStatus.some((r) => r.status === 'convertido' && r.total >= 1));
  assert.ok(stats.byService.some((r) => r.total === 0));
});
