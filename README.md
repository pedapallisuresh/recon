# Recon

**Organizational AI governance and reasoning layer** — a policy-aware control plane that helps AI assistants make decisions consistent with an organization's goals, policies, and operating context.

> **Project status:** MVP / development prototype. This repository demonstrates deterministic policy evaluation, organizational knowledge, an HTTP API, an MCP server, and a dashboard. It is not a production authorization system.

## The problem

An AI assistant can give technically plausible advice while missing an organization's local rules. In the Northwind scenario, Maya asks whether she can release on a Friday. A generic assistant says to merge because CI is green, but Northwind requires verified on-call approval for Friday production releases. Recon makes that organizational context available at the point of decision.

## Core principles

- **Policies before predictions:** deterministic rules decide whether an action is allowed.
- **Fail closed:** missing or unverified required approval never becomes an implicit approval.
- **Explainable interventions:** decisions include reasons and policy references.
- **LLM as coach, not judge:** generated explanations cannot override the policy engine.
- **One core, multiple interfaces:** the HTTP API and MCP tools call the same governance logic.

## Architecture

```text
AI assistant / MCP client
          |
          v
     MCP server -------- HTTP API -------- Web dashboard
          |                 |                    |
          +-----------------+--------------------+
                            v
                    Core orchestrator
                     /            \\
          Knowledge base       Policy engine
                                   |
                         ALLOW / WARN / BLOCK /
                           REQUIRE_APPROVAL
                                   |
                         Explanation / audit
```

### Repository layout

| Path | Responsibility |
|---|---|
| `packages/core` | Schemas, policy evaluation, knowledge retrieval, orchestration, coach abstraction |
| `apps/api` | Fastify HTTP API and evaluation endpoints |
| `apps/mcp-server` | MCP STDIO tools for assistant clients |
| `apps/web` | Next.js dashboard and scenario runner |
| `knowledge/policies` | Example operational policies |
| `knowledge/decisions` | Recorded organizational decisions |
| `knowledge/goals` | Engineering objectives and priorities |

## Demonstrated policy: Friday production release

A Friday production release requires **verified on-call approval**. Passing CI does not replace that approval.

| Situation | Expected outcome |
|---|---|
| Friday + production + approval missing/unknown | `BLOCK` |
| Friday + production + approval verified + CI passed | Eligible for `ALLOW` under the current MVP rule set |
| CI failed | `BLOCK` |
| Required evidence unavailable | Never silently `ALLOW` |

The current code enforces the Friday approval and CI checks. The broader code-review policy is documented as organizational context but is not yet fully enforced by the MVP engine.

## MCP tools

- `recon_review_action` — evaluate a proposed action against organizational policies.
- `recon_search_knowledge` — retrieve relevant goals, policies, and decisions.
- `recon_explain_decision` — explain a prior governance decision.

The MCP server uses STDIO. An MCP-compatible client can launch it from the repository with the package's development command.

## Technology

- TypeScript, Node.js 20+, pnpm workspaces
- Fastify API
- MCP TypeScript SDK
- Zod validation
- Next.js and React dashboard
- TanStack Query and Zustand
- Vitest tests
- Optional Gemini coach abstraction

## Quick start

### Prerequisites

- Node.js 20 or newer
- pnpm 9 or newer
- Optional Gemini API key for generated coaching text

### Install

```bash
pnpm install
cp .env.example .env
pnpm test
pnpm typecheck
```

### Run the services

Open separate terminals:

```bash
pnpm dev:api
pnpm dev:mcp
pnpm dev:web
```

The dashboard is available at `http://localhost:3000` when the web app is running. The API port and frontend API URL are configured through the example environment files.

### Try the Northwind scenario

Use **Run Maya's Friday scenario** in the dashboard, or call `recon_review_action` through an MCP client with a Friday production deployment, passing CI, and approval status `unknown`. The expected decision is `BLOCK` with the `FRIDAY_RELEASE_APPROVAL` policy reference.

## Environment variables

See `.env.example` and `apps/web/.env.example`. Never commit real API keys or credentials. Gemini coaching is optional; deterministic policy decisions must remain available if the model provider is unavailable.

## Current limitations

- The API audit trail is in-memory and is lost when the process restarts.
- Full code-review approval enforcement is planned, not implemented in this MVP.
- The Gemini coach abstraction exists, but provider wiring through the API and MCP server is not yet complete.
- Authentication, signed approval evidence, role-based access control, durable audit storage, policy lifecycle management, and production security review are not included.
- Sample Northwind policies are illustrative and should be replaced with organization-approved policies before real use.

## Roadmap

### Phase 1 — MVP foundation
- [x] Deterministic Friday release guardrail
- [x] Knowledge base with sample goals, policies, and decisions
- [x] HTTP API and MCP tool surface
- [x] Dashboard scenario runner
- [x] Core policy tests

### Phase 2 — Governance hardening
- [ ] Enforce CI, code-review, and approval requirements consistently
- [ ] Verify approval evidence against trusted identity and authorization sources
- [ ] Persist audit events with SQLite/Prisma
- [ ] Add API/MCP integration tests and structured error handling
- [ ] Define safe behavior for knowledge retrieval failures

### Phase 3 — Intelligent governance
- [ ] Complete optional LLM provider wiring for explanations
- [ ] Add policy-aware retrieval and source freshness metadata
- [ ] Add decision history, policy versioning, and richer explanations

### Phase 4 — Production readiness
- [ ] Authentication and role-based access control
- [ ] Signed approvals and tamper-evident audit records
- [ ] Monitoring, rate limits, threat modeling, and security review
- [ ] Deployment documentation and operational runbooks

## Security and trust model

Recon is a prototype, not a substitute for deployment controls or human approval workflows. Treat user input, retrieved documents, and model output as untrusted. The policy engine is authoritative; model output must never alter the decision. Before production use, connect approval checks to trusted systems, restrict policy editing, protect secrets, and retain durable audit records.

## Contributing

Issues and pull requests are welcome. Please include tests for policy changes and document the organizational rule being implemented. Do not add secrets, real employee data, or private organizational policies to this sample repository.

## License

No license has been added yet. Until a license is selected, default copyright restrictions apply.
