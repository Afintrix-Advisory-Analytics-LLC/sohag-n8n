# Afintrix Workflow Automation and Systems Integration

> **Modified version.** This is n8n 3.8.0, changed by Afintrix Advisory Analytics LLC for the internal use of its own
> staff. n8n is copyright n8n GmbH and is used under the [Sustainable Use License](LICENSE.md). See
> [NOTICE-AFINTRIX.md](NOTICE-AFINTRIX.md).

## Start

1. Copy `.env.example` to `.env` and fill it in.
2. Run `docker compose up -d --build`. The build needs about 8 GB of memory for Docker and 15 GB of free disk space.
3. Open the address and create the administrator account: first name `Afintrix`, last name `Administrator`, email
   `support@afintrix.com`. The first person to open a new installation creates this account, so do it right away.

## Move an existing installation

1. Back up the database and the `/home/node/.n8n` folder.
2. Keep the existing `N8N_ENCRYPTION_KEY`. It is in the settings of the old container or in `/home/node/.n8n/config`.
   Without it every saved credential is lost.
3. Keep the existing database settings and volumes. This version changes no data. An installation older than 3.8.0 is
   upgraded by the original steps of n8n when it starts, and that cannot be undone, so test it on a copy first.
4. Start this image in place of `n8nio/n8n`.

## What is different from the original

- Sign-in, setup, invitation and password pages, logos, colors and fonts, in light and dark.
- Emails, form pages, approval pages and the hosted chat page.
- Dates are Eastern time, as MM/DD/YY and 6:30pm. Dates inside workflow data are not changed.
- The product name of the original is replaced in the pages, node texts and server messages.
- Left out of the menus: help and community links, news, templates, the assistant and pages that only offer a paid
  plan. Nothing that needs a license key was unlocked.
- Turned off in the `Dockerfile`: usage reports, update checks, templates, the survey, community packages and the
  registries of the original maker.
- **About** still shows the version, the source code, the license and the third-party licenses. The license requires it.

## Where the design lives

| What | Where |
| --- | --- |
| Color, font and radius values | `afintrix/tokens.json`, then run `node afintrix/tokens.mjs` |
| Page styles | `packages/frontend/@n8n/design-system/src/css/_afintrix.scss` |
| Sign-in pages | `packages/frontend/editor-ui/src/afintrix/` |
| Dates | `packages/frontend/@n8n/composables/src/easternDate.ts`, `packages/frontend/editor-ui/src/afintrix/dateformat.ts` |
| Wording | `afintrix/texts.mjs` |
| Emails | `afintrix/email.mjs` |
| Form pages, node texts, server messages | `afintrix/server.mjs` |

`Dockerfile` builds the pages from this source, places them on the official image of the same version and then applies
`afintrix/apply.mjs`. It stops with an error when a text it must replace is no longer there.

## Update to a newer version

Use only release tags that are also on the `master` branch of n8n, because the license covers no other branch.

1. `git fetch https://github.com/n8n-io/n8n.git tag n8n@<version>` and merge it into `main`. The branch `master` stays the untouched original.
2. Set the new version in `N8N_VERSION` (`Dockerfile`), `docker-compose.yml` and `NOTICE-AFINTRIX.md`.
3. Build, then test on a copy of the database before the live installation.
