# test-data-generator

[![npm](https://img.shields.io/npm/v/consistent-fake-data)](https://www.npmjs.com/package/consistent-fake-data) [![tests](https://github.com/caminillov10/test-data-generator/actions/workflows/test.yml/badge.svg)](https://github.com/caminillov10/test-data-generator/actions/workflows/test.yml) [![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Realistic, consistent fake test data — names, emails, addresses, dates, prices — as CSV, JSON or SQL INSERTs.**
One JavaScript file, no dependencies. Runs in Node, in the browser and in a Web Worker.

▶ **Live demo (no install, no sign-up):** [dataswitchpro.com/test-data-generator](https://dataswitchpro.com/test-data-generator/)
Up to 1,000,000 rows, CSV / JSON / SQL / Excel download, templates, and an editor for every column.

```text
id,first_name,last_name,email,phone,city,created_at,last_login,is_active
1,Jacob,Carter,jacobcarter91@example.org,(212) 555-0172,New York,2025-01-07 00:21:42,2025-02-16 14:55:02,true
2,Andrew,Morgan,andrew.morgan@example.org,(617) 555-0107,Boston,2025-02-01 02:12:11,2025-04-22 15:05:39,true
3,Dylan,Watson,dylanwatson75@example.net,(919) 555-0148,Raleigh,2025-03-28 15:47:07,2025-05-01 00:13:43,true
```
<sub>Output of [`examples/node.js`](examples/node.js) (seed `example`).</sub>

## Why another fake data generator?

Most generators fill every column on its own. That gives you rows that could never exist, and tests that pass on data your app will never see. This engine was built around the complaints people actually have:

| Problem | What this does |
|---|---|
| The email has nothing to do with the name | Each row is one person: the email and username come from the name, the gender matches the first name, the age matches the date of birth, and the street, city, region, postcode, phone, country and coordinates belong together. |
| Orders shipped before they were placed | The `after` type puts a date N–M days after another column (shipped after ordered, last login after sign-up). If the earlier date is blank, the later one is blank too. |
| Duplicates in a “unique” column | `unique: true` guarantees distinct values. An impossible request (500 unique values from 1–100) is reported **before** generating. |
| The SQL breaks on `O'Brien` | Quotes are escaped for each database (and backslashes for MySQL), identifiers are quoted, SQL Server gets `N'…'`, rows go into batched multi-row INSERTs inside a transaction, and an optional `CREATE TABLE` gets types, `PRIMARY KEY`, `NOT NULL` and `UNIQUE`. |
| Different data on every run | A **seed** makes output reproducible on any machine. Adding or removing a column does not change the values in the other columns. |
| Test emails reach real people | Emails use the reserved `example.com/.net/.org` domains by default (RFC 2606). Phone numbers use the ranges set aside for fiction where they exist (US 555-0100–0199, UK 07700 900xxx, France 06 39 98 xx xx). |
| Uniform numbers look fake | `amount` is skewed like real prices (many small, a few large, often ending in .99), lists take weights (`delivered:60, cancelled:10`), and any column can have a percentage of NULLs. |
| Accents and Arabic break | CSV can carry a UTF-8 BOM for Excel, MySQL output sets `utf8mb4`, and SQL Server columns are `NVARCHAR`. |

## Install

```bash
npm install consistent-fake-data
```

It is a single file with no dependencies, so you can also copy `fakedata-core.js` into your project, or load it from a CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/consistent-fake-data@1/fakedata-core.js"></script>
```

## Usage

### Node

```js
const F = require('consistent-fake-data');

const schema = [
  { name: 'id',         type: 'id' },
  { name: 'first_name', type: 'first_name' },
  { name: 'last_name',  type: 'last_name' },
  { name: 'email',      type: 'email', unique: true },
  { name: 'city',       type: 'city' },
  { name: 'created_at', type: 'datetime', p: { from: '-2y', to: 'today' } },
  { name: 'last_login', type: 'after', p: { col: 'created_at', min: 0, max: 90 }, blank: 10 },
  { name: 'status',     type: 'list', p: { values: 'active:70, pending:20, banned:10' } },
  { name: 'total',      type: 'amount', p: { min: 5, max: 900 } }
];

const out = F.produce(schema, { rows: 1000, format: 'sql', dialect: 'postgres', table: 'users', seed: 'demo' });
if (out.errors) throw new Error(out.errors.join('\n'));
require('fs').writeFileSync('users.sql', out.chunks.join(''));
```

### Browser

```html
<script src="fakedata-core.js"></script>
<script>
  const out = FakeData.produce(schema, { rows: 100, format: 'json', seed: 'abc' });
  console.log(out.chunks.join(''));
</script>
```

### Web Worker (large files without freezing the page)

The same file is also a worker. It answers `{ id, schema, opts }` messages with progress updates and the finished result:

```js
const worker = new Worker('fakedata-core.js');
worker.onmessage = (e) => {
  if (e.data.progress !== undefined) return console.log(Math.round(e.data.progress * 100) + '%');
  const blob = new Blob(e.data.chunks, { type: e.data.mime });
  // download or upload the blob
};
worker.postMessage({ id: 1, schema, opts: { rows: 500000, format: 'csv', seed: 'big' } });
```

### Row by row

```js
const g = new F.Generator(schema, { rows: 10, seed: 'x', locale: 'fr_FR' });
if (g.errs.length) throw new Error(g.errs.join('\n'));
for (let i = 0; i < 10; i++) console.log(g.row(i)); // array of values in schema order
```

## Options

| Option | Default | Description |
|---|---|---|
| `rows` | `0` | Number of rows. |
| `format` | `'csv'` | `csv`, `tsv`, `json`, `jsonl`, `sql`, or `rows` (raw arrays). |
| `seed` | `'1'` | Same seed and columns give the same rows. |
| `locale` | `'en_US'` | `en_US`, `en_GB`, `fr_FR`, `de_DE`, `es_ES`, `fr_MA` (Morocco, Latin script), `ar` (Arabic script), or `mix`. |
| `today` | current UTC day | Base for relative dates and ages (milliseconds, UTC). Fix it in tests. |
| `delim` | `','` | CSV delimiter, for example `';'` for Excel set to a decimal comma. |
| `header` | `true` | Include the header row (CSV/TSV). |
| `dates` | `'iso'` | Date style in CSV/TSV: `iso` (2026-03-31), `us` (03/31/2026), `eu` (31/03/2026). |
| `bom` | `true` | Prepend a UTF-8 BOM to CSV (returned as `bom: true`, so you add `'\ufeff'` yourself). |
| `dialect` | `'mysql'` | SQL: `mysql`, `postgres`, `sqlite`, `mssql`. |
| `table` | `'test_data'` | SQL table name. |
| `create` / `drop` | `true` / `false` | Add `CREATE TABLE` / `DROP TABLE IF EXISTS`. |
| `batch` | `500` | Rows per INSERT (SQL Server is capped at 1,000). |
| `tx` | `true` | Wrap the INSERTs in a transaction. |

`produce()` returns `{ chunks, mime, ext, bom }`, or `{ errors: [...] }` when the schema cannot work (duplicate column names, a min above its max, impossible uniqueness, an `after` column without a date to follow…).

## Columns

Each column is `{ name, type, p, blank, unique }`: `p` holds the type's options, `blank` is the percentage of NULLs (0–100), and `unique` forbids repeats.

| Group | Types |
|---|---|
| Keys | `id` (start, step), `uuid`, `fk` (min, max), `pattern` (`ORD-{row:6}`, `SKU-????-###`) |
| Person | `first_name`, `last_name`, `full_name`, `gender`, `email`, `username`, `phone`, `birth_date` (min/max age), `age`, `job_title`, `department`, `company` |
| Address | `street`, `city`, `region`, `postcode`, `country`, `country_code`, `latitude`, `longitude` |
| Numbers | `int` (min, max), `decimal` (min, max, dec), `amount` (min, max, dec, dist), `boolean` (pct) |
| Dates | `date`, `datetime`, `timestamp` (from, to), `time`, `after` (col, min, max days) |
| Text | `list` (weighted values), `word`, `sentence`, `paragraph`, `product`, `category`, `currency` |
| Internet | `url`, `domain`, `ipv4`, `ipv6`, `mac`, `color` |

**Patterns:** `#` digit, `?` capital letter, `*` letter or digit, `{row}` / `{row:6}` row number (padded), `\#` a literal `#`.
**Dates:** a date (`2025-01-31`) or relative to today: `today`, `-30d`, `-6m`, `-2y`, `+1y`.
**Lists:** comma-separated values; a number after `:` is the weight.

`F.guessType('customer_email')` → `{ type: 'email', p: {} }` guesses a type from a column name, which is handy for turning an existing header row or `CREATE TABLE` into a schema.

## Related tables

Generate the parent first, for example 100 customers with `{ type: 'id' }`. Then give the child table a foreign key over the same range: `{ name: 'customer_id', type: 'fk', p: { min: 1, max: 100 } }`. Every `customer_id` then points to a customer that exists.

## Tests

```bash
npm test
```

The generated SQL has been run in PostgreSQL and SQLite. MySQL and SQL Server output follows each database's documented quoting and escaping rules.

## Notes

- The data is made up from lists of common first names, surnames, streets and cities. It does not come from real people.
- Fictional phone ranges exist only for the US, UK and France. Numbers for the other locales follow the right format, so they can match a real number.

## License

[MIT](LICENSE). The online version, with a column editor, templates and Excel export, is at **[dataswitchpro.com/test-data-generator](https://dataswitchpro.com/test-data-generator/)**, alongside free in-browser converters for CSV, JSON, SQL, Excel, XML and YAML at [dataswitchpro.com](https://dataswitchpro.com/).
