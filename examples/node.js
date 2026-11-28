// node examples/node.js  →  writes users.csv, users.json and users.sql next to this file
const fs = require('fs');
const path = require('path');
const F = require('../fakedata-core.js');

const schema = [
  { name: 'id', type: 'id' },
  { name: 'first_name', type: 'first_name' },
  { name: 'last_name', type: 'last_name' },
  { name: 'email', type: 'email', unique: true },
  { name: 'phone', type: 'phone' },
  { name: 'city', type: 'city' },
  { name: 'created_at', type: 'datetime', p: { from: '-2y', to: 'today' } },
  { name: 'last_login', type: 'after', p: { col: 'created_at', min: 0, max: 90 }, blank: 10 },
  { name: 'is_active', type: 'boolean', p: { pct: 85 } }
];

const today = Date.UTC(2026, 10, 28); // fixed so the files are identical on every run
for (const format of ['csv', 'json', 'sql']) {
  const out = F.produce(JSON.parse(JSON.stringify(schema)), { rows: 100, format, seed: 'example', today, dialect: 'postgres', table: 'users' });
  if (out.errors) throw new Error(out.errors.join('\n'));
  const file = path.join(__dirname, 'users.' + out.ext);
  fs.writeFileSync(file, (out.bom ? '\ufeff' : '') + out.chunks.join(''));
  console.log('wrote', file);
}
