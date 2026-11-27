# Development and Validation

## Requirements

- Node.js 22.22 or newer and npm.
- MySQL for runtime account, catalogue, order, and settings operations.
- Private database configuration and a unique Better Auth secret.

The import was checked with Node.js 24.22.3 and npm 11.19.1.

## Build without production credentials

```bash
npm ci
npm run build
npm run type-check
```

The source build produces `dist/client/`, `dist/app.js`, and `dist/server.bundle.cjs`. A successful bundle does not prove that live authentication, database operations, or payment flows work.

## Configure local runtime

```bash
cp env.example .env
mkdir -p .local-config
cp examples/database-config.example.json .local-config/config.json
```

Edit `.local-config/config.json` with credentials for your own development database. Set `NOMAD_ALLOC_DIR` in `.env` to the **absolute** path of that directory, and fill in `BETTER_AUTH_SECRET` with a unique random value.

The exported database loader reads `NOMAD_ALLOC_DIR/config.json`, defaulting to `/alloc/config.json`. It does not read the commented `DB_*` examples that appeared in the original template README. The sample JSON matches the loader's `DATABASE.VALUE` structure.

The MySQL client enables TLS. Use a compatible development MySQL endpoint, and review the exported TLS configuration before deploying outside Airo. The schema is in `src/server/db/schema.ts`; no production data or generated migration history was included in the ZIP. Provision your own development database and review schema changes before applying them.

Start development:

```bash
npm run dev:local
```

This explicitly loads `.env` into the server environment. The original `npm run dev` command remains available when the environment has already been set by the host.

For a configured production environment:

```bash
npm run build
npm start
```

Set the appropriate host, port, origin, and database values for that environment. The exported auth configuration has Airo and localhost origin rules; adapt those rules to the intended custom domain before a new deployment.

## Private settings

The public settings API uses an explicit allowlist. Payment secret keys, SMTP configuration, and unknown future settings are excluded. Private settings in the admin form are write-only, and blank private fields preserve existing saved values.

Set payment keys through private environment variables or the authenticated administration workflow. Do not place private credentials in `VITE_*` variables, which can be exposed in frontend bundles. No real payment was submitted during this repository import.

## Validation

| Check | Result on 27 November 2026 |
| --- | --- |
| Clean dependency install | Passed: `npm ci --ignore-scripts --no-audit --no-fund` |
| Production build | Passed: frontend assets and bundled server generated |
| TypeScript | Passed: `npm run type-check` |
| Public-settings regression tests | All 3 passed |
| Full inherited Vitest suite | Not passing: 45 tests passed, 4 assertions failed; 4 additional suites could not load |

The four assertion failures are in the inherited formatting-plugin tests: the standalone export does not provide the original warning/HMR behavior. Three other suites refer to omitted Airo formatting components, and the server-entry integration suite cannot load without private database configuration. No tests were removed or disabled during publication. No live database or payment acceptance tests were performed.


The full inherited test suite includes tests for Airo template components omitted from the export, plus an integration test that needs database configuration. These limitations remain visible; tests are not removed or silently disabled to produce a passing result.

## Export and deployment boundaries

- The ZIP contains source and packaged assets; hosted catalogue rows, customer records, orders, and remotely stored media are separate.
- External image references remain external; this is not a complete offline mirror.
- Production API operation requires Node.js and MySQL. GitHub Pages alone is insufficient.
- The GitHub publication and its settings protection do not automatically deploy back to GoDaddy.
- Refer to [Product scope](product-scope.md) for incomplete screens and integration work.
