# Contributing

Found a security problem? Do not open an issue, follow [SECURITY.md](SECURITY.md).

## From issue to live

1. **Issue.** Every change starts with one. For anything bigger than a small fix, wait for an answer before you build: that saves you from building something that does not fit.
2. **Fix.** Branch from `dev`, and open a pull request into `dev` with `Closes #12` in it.
3. **Checks.** CI has to pass. Then a maintainer merges it, as one commit.
4. **dev.** The merge goes to a test copy at [hush-next.offspace.studio](https://hush-next.offspace.studio) a few minutes later. It has its own, empty vault: never put a real secret there. The change is tried there.
5. **main.** When dev is good, the maintainer merges `dev` into `main`. That is what [hush.offspace.studio](https://hush.offspace.studio) runs.

Nobody pushes to `dev` or `main` directly, and `main` takes nothing but `dev`.

## Setup

You need [Bun](https://bun.sh) 1.4.5 and Node.js 20 or newer.

```sh
bun install
cp .env.example .env.local                # for the API
cp apps/web/.env.example apps/web/.env.local
```

Fill in `.env.local`:

- `HUSH_MASTER_KEYS`: the output of `bun run admin gen-key --id k1`
- `BETTER_AUTH_SECRET`: the output of `openssl rand -base64 32`

`HUSH_PROXY_SECRET` must be the same in both files, and already is. Then:

```sh
bun run admin create-user --email me@example.com --name Me    # asks for a password, creates the database
bun run dev:api                                                # http://localhost:8787
bun run dev:web                                                # http://localhost:3000, in a second terminal
```

Sign in at http://localhost:3000. The guided setup does the rest.

To use the command from the checkout, run `apps/cli/bin/hush login --api http://localhost:8787`. Do not use `bun run cli` to start other programs: it passes the master key in `.env.local` on to them.

## Commands

| command                      | what                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `bun run check`              | lint, format and types                                                       |
| `bun test`                   | unit tests                                                                   |
| `bun run e2e`                | builds the dashboard and tests everything together, see [e2e](e2e/README.md) |
| `bunx biome check --write .` | fixes the format                                                             |
| `bun run db:generate`        | makes a migration after a change to `apps/api/src/db/schema.ts`              |
| `bun run admin`              | lists the admin commands                                                     |

First time for e2e: `cd e2e && bun install && bun run browser`.

## A good change

- It does one thing, and closes one issue.
- `bun run check`, `bun test` and `bun run e2e` pass. CI runs the same three.
- New behaviour comes with a test for the normal way and one for the way it breaks. For a bug, write the test first and see it fail.
- Changes to `apps/web` follow [DESIGN.md](docs/DESIGN.md). In development, `/_design` shows every shared part. Check light and dark, desktop and phone.
- No secret may end up in a URL, a page title, the console, a log or data sent to the browser unsealed.
- If you change how something works, update [ARCHITECTURE.md](docs/ARCHITECTURE.md) or [INTEGRATION.md](docs/INTEGRATION.md) too.
- Say in the pull request what changed for the person using hush, and how you checked it.

Your change is published under the same [licence](LICENSE.md) as the rest of hush.

[AGENTS.md](AGENTS.md) holds the same rules in more detail, for people and for coding agents.
