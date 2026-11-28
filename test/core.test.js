const test = require('node:test');
const assert = require('node:assert');
const F = require('../fakedata-core.js');

const today = Date.UTC(2026, 10, 28);
const users = () => [
  { name: 'id', type: 'id' },
  { name: 'first_name', type: 'first_name' },
  { name: 'last_name', type: 'last_name' },
  { name: 'email', type: 'email', unique: true },
  { name: 'city', type: 'city' },
  { name: 'created_at', type: 'datetime' },
  { name: 'last_login', type: 'after', p: { col: 'created_at', min: 0, max: 60 }, blank: 20 },
  { name: 'total', type: 'amount' }
];
const json = (schema, opts) => JSON.parse(F.produce(schema, Object.assign({ format: 'json', today }, opts)).chunks.join(''));

test('same seed gives the same rows', () => {
  assert.deepStrictEqual(json(users(), { rows: 50, seed: 'a' }), json(users(), { rows: 50, seed: 'a' }));
  assert.notDeepStrictEqual(json(users(), { rows: 50, seed: 'a' }), json(users(), { rows: 50, seed: 'b' }));
});

test('adding a column does not change the other columns', () => {
  const more = users(); more.splice(2, 0, { name: 'extra', type: 'word' });
  const a = json(users(), { rows: 30, seed: 's' }), b = json(more, { rows: 30, seed: 's' });
  a.forEach((r, i) => { assert.strictEqual(b[i].email, r.email); assert.strictEqual(b[i].total, r.total); });
});

test('email is built from the name', () => {
  json(users(), { rows: 200, seed: 'n' }).forEach((r) => {
    const local = r.email.split('@')[0], last = r.last_name.toLowerCase().replace(/[^a-z]/g, '');
    assert.ok(local.includes(last), r.email + ' / ' + r.last_name);
    assert.match(r.email, /@example\.(com|net|org)$/);
  });
});

test('"after" dates follow their column, and stay blank when it is blank', () => {
  json(users(), { rows: 500, seed: 'd' }).forEach((r) => { if (r.last_login) assert.ok(r.last_login >= r.created_at); });
  const s = [{ name: 'a', type: 'date', blank: 50 }, { name: 'b', type: 'after', p: { col: 'a' } }];
  json(s, { rows: 200, seed: 'z' }).forEach((r) => { if (r.a === null) assert.strictEqual(r.b, null); });
});

test('unique emails across 20,000 rows', () => {
  const s = [{ name: 'email', type: 'email', unique: true }];
  const rows = json(s, { rows: 20000, seed: 'u' });
  assert.strictEqual(new Set(rows.map((r) => r.email)).size, 20000);
});

test('impossible uniqueness is reported before generating', () => {
  const r = F.produce([{ name: 'n', type: 'int', unique: true, p: { min: 1, max: 5 } }], { rows: 10, format: 'csv' });
  assert.ok(r.errors && /only have 5/.test(r.errors[0]));
});

test('SQL escapes quotes and is valid for each dialect', () => {
  const s = [{ name: 'id', type: 'id' }, { name: 'order', type: 'list', p: { values: "O'Brien, back\\slash" } }, { name: 'ok', type: 'boolean' }];
  const sql = (dialect) => F.produce(JSON.parse(JSON.stringify(s)), { rows: 3, format: 'sql', dialect, seed: 'q', table: 'my table' }).chunks.join('');
  assert.match(sql('postgres'), /CREATE TABLE IF NOT EXISTS "my table"/);
  assert.match(sql('postgres'), /'O''Brien'|'back\\slash'/);
  assert.match(sql('mysql'), /`order`/);
  assert.match(sql('mysql'), /SET NAMES utf8mb4/);
  assert.match(sql('mssql'), /\[my table\]/);
  assert.match(sql('mssql'), /N'/);
});

test('guessType reads common column names', () => {
  const g = (n) => F.guessType(n).type;
  assert.strictEqual(g('customer_email'), 'email');
  assert.strictEqual(g('created_at'), 'datetime');
  assert.strictEqual(g('signup_date'), 'date');
  assert.strictEqual(g('userId'), 'fk');
  assert.strictEqual(g('is_active'), 'boolean');
  assert.strictEqual(g('zip'), 'postcode');
});

test('every locale produces rows', () => {
  ['en_US', 'en_GB', 'fr_FR', 'de_DE', 'es_ES', 'fr_MA', 'ar', 'mix'].forEach((locale) => {
    const r = json([{ name: 'n', type: 'full_name' }, { name: 'c', type: 'city' }, { name: 'p', type: 'phone' }], { rows: 5, seed: 'l', locale });
    assert.strictEqual(r.length, 5);
    r.forEach((x) => assert.ok(x.n && x.c && x.p));
  });
});
