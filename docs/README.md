# Documentation

**Owns:** the index of this folder and the source-of-truth order. The read order
for AI tools is in the root [`AGENTS.md`](../AGENTS.md).

This folder is the contract between the **Hedwig frontend**, the **future backend
service**, and **AI coding agents**. Each document starts with an **Owns:** line.
A fact lives in exactly one document; the others link to it.

| Document | Audience | Owns |
| --- | --- | --- |
| [`known-gaps.md`](./known-gaps.md) | Everyone | Where the code differs from the rules |
| [`ai-agent-guide.md`](./ai-agent-guide.md) | AI agents | Recipes, debugging, anti-patterns, report format, prompt template, glossary |
| [`architecture.md`](./architecture.md) | Developers, AI | Principles, feature template, import boundaries, naming, coding style |
| [`features.md`](./features.md) | Developers, AI | Feature ownership and public entries |
| [`rendering.md`](./rendering.md) | Developers, AI | SSG, ISR, SSR, PPR, caching and invalidation, per-route table |
| [`seo.md`](./seo.md) | Developers, AI | Metadata, canonical, robots, sitemap, JSON-LD, OG, Persian SEO |
| [`data-fetching.md`](./data-fetching.md) | Developers, AI | Adapter pattern, HTTP client, Server Actions, wiring recipe |
| [`client-data-fetching.md`](./client-data-fetching.md) | Developers, AI | axios client, TanStack Query setup, query keys, mutations, hydration |
| [`ui-and-styling.md`](./ui-and-styling.md) | Developers, AI | Tailwind tokens, RTL, fonts, images, accessibility |
| [`env.md`](./env.md) | Everyone | Environment variables |
| [`auth-flow.md`](./auth-flow.md) | Frontend + backend | Login/sign-up, NextAuth, mock OTP, backend hand-off |
| [`data-model.md`](./data-model.md) | Backend + frontend | Entities, fields, enums, invariants |
| [`api-contract.md`](./api-contract.md) | Backend + frontend | Endpoints, payloads, errors (a design contract, only partly implemented) |
| [`testing-and-quality.md`](./testing-and-quality.md) | Everyone | Verification and definition of done |
| [`deployment.md`](./deployment.md) | Everyone | Build, headers, launch checklist |

Backend team: read `data-model.md` and `api-contract.md`, then skim
`data-fetching.md` to see how the frontend consumes the API.

## Source of truth

1. **Runtime behaviour:** the code in `src/`.
2. **Installed Next.js behaviour:** `node_modules/next/dist/docs/01-app/`.
3. **Rules and conventions:** these docs. Where the code differs, the difference is
   listed in `known-gaps.md`.

If code and docs disagree and the gap is not listed, fix the docs in the same
change (or add the gap). Never let them drift silently.

## Using other AI tools

`AGENTS.md` is the single instruction file. Claude Code reads it through
`CLAUDE.md`, Gemini CLI through `GEMINI.md`, and Codex, Cursor, Copilot and many
others read `AGENTS.md` directly. DeepSeek and other models have no config file of
their own; they are used through a client (for example Aider, Cline, Continue or
OpenCode). Point that client at `AGENTS.md`, or paste this at the start of the
session: "Read AGENTS.md, then the docs it lists for this task."

A copy-paste prompt for any tool is in `ai-agent-guide.md` section 12.
