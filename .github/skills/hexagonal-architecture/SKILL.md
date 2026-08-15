---
name: hexagonal-architecture
description: 'Use when adding, moving, or reviewing code in backend/ (or any service that should follow ports-and-adapters). Covers hexagonal architecture layering — domain, application (use cases + ports), adapters (inbound/outbound) — for this Fastify + TypeScript monorepo. Trigger on: "hexagonal", "ports and adapters", "new endpoint", "new use case", "repository", "adapter", "domain logic", backend feature requests, or backend structure reviews.'
---

# Hexagonal Architecture (Ports & Adapters) — Tzeiki Backend

## When to Use

- Adding a new backend feature (endpoint, background job, integration).
- Reviewing whether backend code respects layering / dependency direction.
- Deciding where a new file belongs in `backend/src/`.

## Layers & Folder Structure

```
backend/src/
├── domain/                  # Pure business types & rules. No framework, no I/O.
├── application/
│   ├── ports/               # Interfaces the application needs from the outside world
│   │                        # (repositories, clock, mailer, etc.), named *.port.ts
│   └── use-cases/           # Orchestration logic. One class/function per use case.
├── adapters/
│   ├── inbound/              # Things that DRIVE the app (call into use cases)
│   │   └── http/
│   │       ├── server.ts     # Fastify instance creation, plugin registration
│   │       └── routes/       # Route handlers, map HTTP <-> use case DTOs
│   └── outbound/             # Things the app DRIVES (implement ports)
│       └── persistence/      # Repository implementations (in-memory, DB, etc.)
└── main.ts                   # Composition root: wires adapters to use cases, starts server
```

Note: never name this file `index.ts` — see the `code-style-conventions` skill (no `index.ts`/`index.js` files anywhere in this repo).

Shared cross-app DTOs (e.g. `CreateTestingItemRequest`, `TestingItem`) live in `@tzeiki/common` (imported via subpaths like `@tzeiki/common/dtos/testing-item`, see `code-style-conventions` skill) and are treated as the domain/contract types — reuse them instead of redefining, unless backend-only domain logic needs a richer internal model.

## Dependency Rule

Dependencies only point **inward**: `adapters → application → domain`.

- `domain/` imports nothing from `application/` or `adapters/`.
- `application/` imports `domain/` and its own `ports/` (interfaces only, never concrete adapters).
- `adapters/` implement `application/ports/*` or call `application/use-cases/*`. Adapters may import Fastify, database clients, SDKs, etc. — that's the whole point of isolating them here.
- `main.ts` is the **only** place allowed to `new` up concrete adapters and inject them into use cases.

## Adding a New Feature — Checklist

1. **Domain**: define/reuse the entity/type in `domain/` (or `@tzeiki/common/dtos/<feature>` if shared with frontend).
2. **Port**: if the use case needs external state (DB, cache, third-party API), declare an interface in `application/ports/<name>.port.ts`.
3. **Use case**: implement orchestration in `application/use-cases/<verb-noun>.ts` as a class taking its ports via constructor injection. No Fastify types here.
4. **Outbound adapter**: implement the port in `adapters/outbound/<...>/<impl>.ts` (e.g. `in-memory-x.repository.ts`, later swappable for a real DB).
5. **Inbound adapter**: add/extend a route in `adapters/inbound/http/routes/`. Handlers only translate HTTP request/response <-> use case input/output — no business logic in route handlers.
6. **Wire it up**: instantiate the adapter + use case in `main.ts` and pass into the route registration / server factory.

## Rules of Thumb

- If a file imports `fastify` and isn't in `adapters/inbound/http/`, it's misplaced.
- If a use case imports a concrete repository class instead of its port interface, that's a dependency-direction violation.
- Route handlers should be thin: validate/parse input, call one use case, map result to a response. Push validation logic into the use case if it's a business rule (e.g. "name required" is arguably domain validation, not just HTTP validation).
- Prefer constructor injection over singletons/module-level globals so use cases stay testable without Fastify or a real DB.
- Keep new ports minimal — only declare methods the current use cases actually need (interface segregation).

## Example (current `testing` feature)

```
domain/                     -> reuses TestingItem / CreateTestingItemRequest from @tzeiki/common/dtos/testing-item
application/ports/testing-item-repository.port.ts   -> type { save(item): Promise<TestingItem> }
application/use-cases/create-testing-item.ts         -> CreateTestingItemUseCase(repository)
adapters/outbound/persistence/in-memory-testing-item.repository.ts -> implements the port
adapters/inbound/http/routes/testing.routes.ts       -> POST /testing, calls the use case
adapters/inbound/http/server.ts                      -> builds Fastify instance, registers cors + routes
main.ts                                              -> composition root, starts the server
```
