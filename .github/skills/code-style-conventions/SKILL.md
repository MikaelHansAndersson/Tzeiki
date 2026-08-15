---
name: code-style-conventions
description: 'Use when writing or reviewing any TypeScript/JavaScript code in this monorepo (frontend/, backend/, common/). Covers import/export style, file naming, type declarations, variable declarations, control-flow braces, and function style. Trigger on: writing new files, adding exports, reviewing code style, "how should I name this file", "interface vs type", any new TS/JS code in this repo.'
---

# Code Style Conventions — Tzeiki Monorepo

These are hard rules for all TypeScript/JavaScript code in `frontend/`, `backend/`, and `common/`, in addition to whatever ESLint enforces. Apply them by hand even where lint doesn't (yet) catch a violation.

## Imports & Exports

- **Always use named imports/exports. Never use `export default` or `import Foo from '...'`.**
  - Even when a third-party package (e.g. Fastify, `@sveltejs/adapter-node`) only ships a default export, import it with a named binding via destructuring/rename where the package also exposes a named alternative, or bind the default import to a clearly named local const — do not add `export default` to _our own_ code.
  - Good: `export const buildServer = () => { ... }`
  - Bad: `export default function buildServer() { ... }`

## File Naming

- **Never create a file named `index.ts`/`index.js`.** Name the file after what it contains/does (e.g. `testing.ts`, `create-testing-item.ts`, `testing-item-repository.port.ts`).
- This applies even to barrel/entry files — e.g. prefer `common/src/testing.ts` re-exported directly via the package's `exports` map, rather than routing everything through an `index.ts` barrel.

## Types vs Interfaces

- **Always use `type` instead of `interface`.**
  - Good: `export type TestingItem = { id: string; name: string; description: string };`
  - Bad: `export interface TestingItem { id: string; name: string; description: string }`
  - Applies to DTOs in `common/`, ports, use-case params/return shapes, component props, etc.
  - Union/intersection composition should use `type` aliases (`&`, `|`) rather than `interface extends`.

## DTOs / Request & Response Types

Shared cross-app contract types live in `@tzeiki/common`, one file per feature at `common/src/dtos/<feature>.ts` (never `index.ts`, never a barrel file). No `.dto` suffix on the filename — living in the `dtos/` folder already conveys that. `common/package.json` maps the entire `src/` folder via a single generic wildcard export: `"./*": "./src/*.ts"`. Consumers import directly using the file's path relative to `src/`, e.g. `import type { CreateTestingItemRequest } from '@tzeiki/common/dtos/testing-item';` — never from the bare package root. Adding a new file anywhere under `common/src/` (DTOs or otherwise) just works automatically through the wildcard; no `package.json` changes needed.

- **Entity types are plain nouns** — no suffix. e.g. `TestingItem` describes the persisted/returned shape of a thing.
- **Per-endpoint payloads get explicit `Request`/`Response` suffixes**, named after the operation, not the generic entity:
  - `CreateTestingItemRequest` — the request body shape for creating a `TestingItem`.
  - `CreateTestingItemResponse` — the response shape for that same operation (often just an alias of the entity type, e.g. `type CreateTestingItemResponse = TestingItem;`, but keep it as its own named type so the endpoint's contract can evolve independently of the entity).
- Don't reuse a bare entity type as if it were the request DTO — even if the shape is currently identical, name it for what it represents on the wire (`CreateTestingItemRequest`, `UpdateTestingItemRequest`, etc.), since request/response shapes tend to diverge from the entity over time (e.g. request omits `id`, response might omit internal-only fields).
- One file per feature/resource under `common/src/dtos/` is fine holding the entity + all of its request/response types together (see `common/src/dtos/testing-item.ts` for the current example).

### Define DTOs as Zod schemas, not plain `type` aliases

All DTOs going between frontend and backend must be defined as **Zod schemas**, with the TypeScript `type` derived via `z.infer<...>` — never write the plain object shape by hand. This gives runtime validation (at the HTTP boundary, on both request bodies and response payloads) for free, using the exact same contract on both ends.

- One schema per shape, one `type` inferred from it, named with a `Schema` suffix on the schema and no suffix on the inferred type:

  ```ts
  import { z } from "zod";

  export const testingItemSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
  });
  export type TestingItem = z.infer<typeof testingItemSchema>;

  export const createTestingItemRequestSchema = testingItemSchema.omit({
    id: true,
  });
  export type CreateTestingItemRequest = z.infer<
    typeof createTestingItemRequestSchema
  >;

  export const createTestingItemResponseSchema = testingItemSchema;
  export type CreateTestingItemResponse = z.infer<
    typeof createTestingItemResponseSchema
  >;
  ```

- **Derive request/response schemas from the base entity schema** with `.omit()`/`.extend()`/`.partial()` rather than redeclaring fields, so the entity stays the single source of truth (see `common/src/dtos/testing-item.ts`).
- **Backend**: parse `request.body` with the request schema in the route handler (`schema.safeParse(request.body)`), return `400` with the Zod error on failure. Never do manual `if (!field)` presence checks — Zod handles that and produces better error messages. See `backend/src/adapters/inbound/http/routes/testing.routes.ts`.
- **Frontend**: parse the fetched JSON with the response schema (`schema.parse(await response.json())`) before using it, so a backend contract drift fails loudly and immediately instead of producing a silently-wrong-shaped object downstream.
- `zod` is a dependency of `@tzeiki/common` (schemas live there) and is also declared directly in `backend/package.json` and `frontend/package.json` since both import schemas (not just inferred types) from `@tzeiki/common`.

## Null vs Undefined

- **Never use `null`. Use `undefined` for "no value" everywhere** — variable initializers, optional state, function return values, and arguments to functions/constructors (e.g. `JSON.stringify(value, undefined, 2)` instead of `JSON.stringify(value, null, 2)`).
  - Good: `let result = $state<TestingItem | undefined>(undefined);`
  - Bad: `let result = $state<TestingItem | null>(null);`
  - Enforced by `unicorn/no-null` (`error`) in the shared ESLint config (`common/eslint.ts`), with `checkArguments: true` (default) so it also catches `null` passed as a call argument.
  - The only acceptable exception is interop with a third-party API/type that specifically requires `null` (e.g. some DOM APIs, some library option objects) — in that narrow case, use `// eslint-disable-next-line unicorn/no-null` with a short comment explaining why.

## Variable Declarations

- **Prefer `const` always.** Only use `let` when a binding must genuinely be reassigned (loop counters/accumulators where no cleaner functional alternative exists). Never use `var`.

## Control Flow

- **Always use curly braces** for `if`/`else`/`for`/`while`/etc., even for single-statement bodies. No one-line braceless conditionals.
  - Good:
    ```ts
    if (!name) {
      return reply.status(400).send({ error: "name is required" });
    }
    ```
  - Bad: `if (!name) return reply.status(400).send({ error: 'name is required' });`

## Functions

- **Always use arrow functions instead of `function` declarations/expressions**, including for exported top-level functions, callbacks, and route handlers.
  - Good: `export const createTestingItem = async (request: CreateTestingItemRequest) => { ... }`
  - Bad: `export async function createTestingItem(request: CreateTestingItemRequest) { ... }`
  - Exception: class methods (still written as shorthand methods on the class, since classes have no arrow-function-based alternative) and cases where a named `function` is required for hoisting.
  - Keep arrow functions that are a single `return` expression on one line where it stays readable (e.g. `const double = (n: number) => n * 2;`) rather than wrapping in a block body.

## General

- Follow whatever the project's ESLint config says in addition to these rules — if ESLint and this document ever conflict, flag it rather than silently picking one.
