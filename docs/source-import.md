# Source Import Record

| Item | Value |
| --- | --- |
| Source | User-supplied GoDaddy Airo export, `Jewaco (3).zip` |
| Import date | 27 November 2026 |
| Archive SHA-256 | `3fa2525f3eabebf1a8e205fcfe5934c6f7f9b13fb4e14d2ba938406cd707f095` |
| Exported files | 304 |
| Archive layout | Contents of `Jewaco/` imported at repository root |
| Source coverage | 44 page components, 69 API handlers, 22 MySQL table definitions |

Every file path in the supplied export is retained. Existing repository screenshots and portfolio history are preserved. The archive's template README is also preserved at `docs/airo-template-readme.md`.

## Changes made during publication

- Replaced the template README with Jewaco-specific documentation and updated the existing portfolio documents.
- Removed references to Airo-only development plugins and their generated wrapper from `vite.config.ts`; kept the application and server build pipeline.
- Repaired the npm lockfile by adding the missing `yjs`, `lib0`, and `isomorphic.js` peer dependency entries. Previously locked package versions were not changed.
- Named the npm package `jewaco-electronics-commerce`, prevented accidental npm publication, and added local-development and production-start scripts.
- Updated one retained template test import to the plugin's exported path.
- Restricted public settings to explicitly public fields; added regression tests and preserved write-only private fields when the admin form saves.
- Added setup examples and ignore rules for private configuration, environments, and generated output.

## Export boundaries

This is the complete supplied source export, not a copy of GoDaddy's hosting account. Live database rows, service credentials, original platform Git history, and media outside the ZIP are not included. Some template modules referenced by inherited tests are also omitted by the export; these are documented rather than presented as a passing full test suite.

Credential-pattern review found template examples and UI placeholders, not embedded live credentials. No database export, local environment file, installed dependency directory, build output, or private configuration is published with this import.
