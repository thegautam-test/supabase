## Cursor Cloud specific instructions

### Overview

Supabase is a monorepo (pnpm workspaces + Turborepo) containing several apps and shared packages. The primary app for development is **Studio** (`apps/studio`), the Supabase Dashboard built with Next.js. See `DEVELOPERS.md` for general setup docs and `package.json` scripts for available commands.

### Docker requirement

Studio requires a full Supabase backend stack (Postgres, Auth, Storage, PostgREST, etc.) running via Docker. Docker must be started before `supabase start`:

```sh
sudo dockerd &>/tmp/dockerd.log &
sleep 3
sudo chmod 666 /var/run/docker.sock
```

The Docker daemon needs `fuse-overlayfs` storage driver and `iptables-legacy` in the Cloud Agent VM (already configured during initial setup via `/etc/docker/daemon.json`).

### Starting the backend

```sh
npx supabase start -x studio
npx supabase status --output json > keys.json
node scripts/generateLocalEnv.js
```

This generates `apps/studio/.env.test` with connection keys. The `-x studio` flag excludes the Studio container since we run it ourselves via Next.js dev.

### Running Studio (dev mode)

```sh
cd apps/studio && NODE_ENV=test pnpm dev
```

Studio runs on `http://localhost:8082`. The `NODE_ENV=test` is required so it reads `.env.test` for local backend connection details.

### Key commands (see `package.json` for full list)

| Task | Command |
|------|---------|
| Install deps | `pnpm install` |
| Lint (Studio) | `pnpm --filter studio lint` |
| Test (Studio) | `pnpm --filter studio test` |
| Dev (Studio) | `pnpm dev:studio` or `NODE_ENV=test pnpm --prefix apps/studio dev` |
| Typecheck | `pnpm typecheck` |
| Format | `pnpm format` |

### Gotchas

- The Supabase CLI is installed as a devDependency (`supabase` package in root `package.json`) and downloaded during `pnpm install` postinstall. Use `npx supabase` to invoke it.
- `supabase start` pulls ~15+ Docker images on first run, which can take several minutes.
- If Docker containers are already running from a previous session, `supabase start` will reuse them. Use `npx supabase stop` to tear down.
- Studio lint produces ~2200 warnings (all `@typescript-eslint/no-explicit-any`) but zero errors. This is expected.
- Studio unit tests use Vitest with coverage via `@vitest/coverage-v8`.
