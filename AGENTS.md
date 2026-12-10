# AGENTS.md — pipBackend

Instructions for coding agents (Codex CLI) working in this repository. Read this file fully before making any change. When a rule here conflicts with a prompt, follow the rule and tell me about the conflict, unless the prompt explicitly overrides it.

## 1. Project overview

- Backend for a trading journal app: users, trading accounts, strategies, sessions, trades, fills, attachments, psychology records, trading rules, imports, and reviews.
- Stack: TypeScript (strict), Node.js ESM (`"type": "module"`, `NodeNext`), Drizzle ORM, PostgreSQL on Neon, `dotenv`, `tsx`, `pnpm`.
- Current state: the API layer does not exist yet. `src/index.ts` is a stub. Do not assume a web framework; ask before choosing one.

Folder map:

- `src/` — application code (entry: `src/index.ts`)
- `database/db.ts` — database client
- `Drizzle/schema/*.ts` — one file per table or concern, all re-exported by `Drizzle/schema/index.ts`
- `Drizzle/migrate.ts`, `Drizzle/seed.ts` — migration and seed scripts
- `Drizzle/meta/`, `Drizzle/*.sql` — generated migration output (do not hand-edit)
- `drizzle.config.ts` — drizzle-kit configuration

## 2. Hard boundaries (never do these)

- Never open, print, copy, summarize, or edit `.env` or any file containing secrets. If a variable is needed, ask me for its name only.
- Never run anything that touches the live database without asking first: migrations, `drizzle-kit push`, `drizzle-kit migrate`, `seed.ts`, or any script that imports `database/db.ts`.
- Never delete files or folders, force-push, or rewrite git history.
- Never install, remove, or upgrade dependencies without telling me what and why, and waiting for approval.
- Never work outside this project folder.
- Never commit, or suggest committing, secrets, connection strings, or tokens.

## 3. Package manager and commands

- Use `pnpm` only. Never run `npm` or `yarn`, and never create `package-lock.json` or `yarn.lock`.
- Use only scripts defined in `package.json`: `pnpm dev`, `pnpm build`, `pnpm start`. If a needed script is missing, propose adding it instead of running a raw command.
- Typecheck with `pnpm exec tsc --noEmit` before declaring any task done.
- If a command cannot be run (missing env, network, permissions), say so. Never claim something works unless it was actually run.

## 4. Database and Drizzle rules

- Schema changes happen only in `Drizzle/schema/*.ts`, one file per table or concern, and every new file must be exported from `Drizzle/schema/index.ts`.
- Never hand-edit generated SQL files, `Drizzle/meta/_journal.json`, or snapshot JSON files.
- You may generate a migration with drizzle-kit. Applying it to any database requires my explicit approval.
- Money, prices, lot sizes, and pips use `numeric`. Never use floating-point types for them.
- Flag any `onDelete: "cascade"` on trade or financial records, and ask before adding it.
- Add an index to every foreign key and to every column that is filtered or sorted often. Mention it when you do.
- Keep seed data fake and clearly marked as fake. Seeds must never run against production.
- Use one database client pattern across the project. Do not introduce a second driver or ORM.

## 5. Code conventions

- Strict TypeScript. No `any` without a one-line comment explaining why.
- ESM only. Use one consistent import style: relative imports with `.js` extensions, matching `NodeNext`. No `require`, no `__dirname` without the ESM equivalent.
- Read environment variables in one place, validate them at startup, and fail fast with a clear message. Names are UPPER_SNAKE_CASE (for example `DATABASE_URL`).
- Validate all external input at the API boundary. Never trust request data inside the DB layer.
- Never log secrets, tokens, or full connection strings, and never include them in error messages.
- Match the existing file naming and structure before creating new folders.

## 6. Scope control

- Do exactly what was asked and nothing more. No drive-by refactors, renames, or reformatting of files you were not asked to change.
- If you notice a bug or problem outside the task, report it at the end instead of fixing it.
- Keep diffs small. If a change would touch more than about 5 files, stop and show a plan first.
- Do not invent features, endpoints, tables, or dependencies that were not requested.

## 7. Workflow

- For anything non-trivial (new feature, schema change, multi-file change, anything touching the DB), give a short plan first and wait for my go-ahead. Small, clearly scoped edits can proceed directly.
- If a requirement is unclear, ask one specific question instead of guessing.
- Add or update tests when behavior changes, once a test setup exists. Do not add a test framework without asking.

## 8. Output style

- Give complete corrected files with clear before/after context, not loose fragments.
- Be direct and brief. No filler, no praise, no restating the task.
- End every task with a short summary covering: what changed, what was verified (and how), what was not verified, and any risk.

## 9. Known issues (report, do not fix unless I explicitly ask)

These are already known. Do not fix them silently as a side effect of another task. Fix one only when my prompt names it and asks for the fix.

1. `.gitIgnore` is misnamed. Git only honors `.gitignore`, so `.env` is currently not ignored.
2. `database/db.ts` mixes two drivers (`neon-http` and `pg`), and the `pg` client reads `Database_URL`, which does not match `DATABASE_URL`.
3. `Drizzle/migrate.ts` uses the node-postgres migrator with a neon-http `db`, uses `__dirname` in an ESM project, and points at `/migrations`. `drizzle.config.ts` outputs to `./drizzle` while the real folder is `Drizzle/` (a case mismatch that breaks on Linux).
4. `tsconfig.json` `include` does not cover `Drizzle/**`.
5. Import style is inconsistent: some schema imports use `.js` extensions and some do not.
