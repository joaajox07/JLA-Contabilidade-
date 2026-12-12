// Recria o banco do zero (apaga data/jla.db). Uso: npm run db:reset
import 'dotenv/config';
import { rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dbPath = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data', 'jla.db');
rmSync(dbPath, { force: true });
rmSync(`${dbPath}-wal`, { force: true });
rmSync(`${dbPath}-shm`, { force: true });
await import('./db.js');
console.log('Banco recriado com schema + seed.');
