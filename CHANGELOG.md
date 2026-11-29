# Changelog

## 1.0.1 (2026-11-29)

- Published on npm as `consistent-fake-data` (the name `test-data-generator` was refused as too close to an existing package).
- Releases are published from GitHub Actions with npm trusted publishing and provenance.

## 1.0.0 (2026-11-29)

First release.

- 46 column types: keys, person, address, numbers, dates (including `after`), text, internet.
- Rows stay consistent: email and username from the name, gender from the first name, age from the birth date, matching address parts.
- Output: CSV, TSV, JSON, JSON Lines, SQL INSERTs (MySQL, PostgreSQL, SQLite, SQL Server) with optional `CREATE TABLE`.
- Seeded and reproducible; `unique` columns with capacity checks before generating.
- Locales: en_US, en_GB, fr_FR, de_DE, es_ES, fr_MA, ar, mix.
- Runs in Node 18+, the browser and a Web Worker.
