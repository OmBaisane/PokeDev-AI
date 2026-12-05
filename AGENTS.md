# PokeDev AI — Agent Instructions

## Project Overview

PokeDev AI is an AI-powered debugging assistant and gamified developer learning companion.

- Target audience: Beginner and intermediate developers.
- Supported languages: JavaScript, TypeScript, and Python.
- Product purpose: Portfolio and educational showcase project.
- Avoid unnecessary features, paid services, dependencies, and scope expansion.

## Technology Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- MongoDB and Mongoose
- Groq SDK with `openai/gpt-oss-20b`
- Zod for validation
- Argon2 for password hashing
- Upstash Redis for rate limiting

## Project Architecture

Follow the existing project structure and conventions.

Important directories:

- `app/` — App Router pages, layouts, API routes, and server actions.
- `components/` — Reusable UI components.
- `hooks/` — Custom React hooks.
- `lib/` — Shared application logic and services.
- `models/` — Mongoose models.
- `public/` — Static assets, branding, and images.

Before creating a new file or directory:

1. Inspect the existing implementation.
2. Check whether reusable functionality already exists.
3. Follow established naming and folder conventions.
4. Avoid duplicate utilities and unnecessary abstractions.

## Next.js and React Guidelines

- Use the App Router conventions supported by the installed Next.js version.
- Read relevant documentation from `node_modules/next/dist/docs/` before implementing unfamiliar or version-sensitive APIs.
- Prefer Server Components by default.
- Use `"use client"` only when client-side interactivity, state, effects, or browser APIs are required.
- Keep server-only logic out of client components.
- Use Server Actions and Route Handlers according to their existing project patterns.
- Handle loading, error, empty, and success states appropriately.
- Avoid unnecessary client-side JavaScript and excessive component complexity.
- Use Next.js image and navigation features appropriately.

## TypeScript and Code Quality

- Maintain strict TypeScript compatibility.
- Avoid `any`; prefer proper types, interfaces, and inferred types.
- Do not suppress TypeScript errors without a justified reason.
- Keep functions focused and readable.
- Prefer existing utilities over duplicated implementations.
- Remove unused imports, variables, and dead code.
- Do not introduce dependencies without a clear need.
- Preserve existing functionality when refactoring.

## Authentication and Security

Authentication and security are critical.

- Use the existing authentication and data-access patterns.
- Never expose session tokens, passwords, API keys, or server secrets.
- Preserve HTTP-only session cookie protections.
- Use Argon2 for password hashing.
- Preserve hashed session-token handling.
- Verify authentication and authorization on protected server operations.
- Never rely only on client-side route protection.
- Validate untrusted request data with Zod.
- Use existing request-body parsing and validation utilities.
- Apply appropriate rate limits to sensitive API endpoints.
- Do not expose internal errors, stack traces, or sensitive database details to clients.
- Keep environment variables and server-only dependencies out of client bundles.

## Database Guidelines

- Use the existing Mongoose connection utility.
- Reuse existing models and schemas.
- Avoid creating duplicate database connections.
- Handle missing records and database errors safely.
- Preserve indexes, uniqueness constraints, and data-integrity rules.
- Consider duplicate requests and concurrent updates when modifying progression data.

## AI Integration

- Use the existing Groq integration and configuration.
- Keep AI provider logic inside the existing AI service layer.
- Validate incoming AI analysis requests.
- Validate and safely handle AI responses.
- Handle provider failures, invalid responses, and rate limits.
- Do not expose the Groq API key to client-side code.
- Do not introduce another AI provider unless explicitly requested.

## Progression and Gamification

Preserve the existing progression architecture.

- Use the existing reward-service for XP rewards.
- Preserve duplicate-reward prevention.
- Respect existing ProgressEvent uniqueness constraints.
- Keep XP calculations consistent across activities.
- Preserve existing Pokémon starter and evolution mappings.
- Keep quest, challenge, milestone, and achievement rewards consistent.
- Avoid awarding XP directly from untrusted client input.
- Do not change progression balance without an explicit requirement.

## UI and Design System

Follow the existing PokeDev AI visual identity:

**Obsidian Aurora Gold**

- Background: `#0B0B0D`
- Primary gold: `#D6A84B`
- Highlight gold: `#E6BD69`
- Lavender: `#C6A8FF`
- Primary text: `#F5F2E9`
- Fonts: Space Grotesk, Inter, and JetBrains Mono.

Design principles:

- Maintain visual consistency across the application.
- Follow existing theme and component patterns.
- Preserve Fire, Water, and Grass theme functionality.
- Build responsive layouts for mobile, tablet, and desktop.
- Support keyboard navigation and accessible interactions.
- Include appropriate focus, hover, disabled, and loading states.
- Avoid unnecessary animations and layout shifts.
- Reuse existing design tokens and UI components.

## Performance and SEO

- Avoid unnecessary client components and expensive rendering.
- Optimize images and static assets.
- Avoid unnecessary database queries.
- Preserve existing metadata and canonical URLs.
- Keep private dashboard and authentication pages protected from search indexing.
- Preserve `robots.ts`, `sitemap.ts`, manifest, and social preview configuration.
- Do not expose private application routes through the public sitemap.

## Environment Variables

Use `.env.example` as the source of truth for required environment variables.

Never:

- Commit `.env.local`.
- Hardcode credentials.
- Print secret values in logs.
- Expose server-side secrets through public environment variables.

Required integrations currently include MongoDB, Groq, and Upstash Redis.

## Testing and Validation

After meaningful changes, run the relevant checks:

```bash
npx tsc --noEmit
npm run lint
npm run build
git diff --check
```

Do not claim a check passed unless its actual output confirms success.

For UI changes, verify affected pages and responsive layouts.

For API or authentication changes, test success cases, invalid input, unauthorized access, and relevant failure cases.

For progression changes, verify XP calculation and duplicate-reward prevention.

## Git Workflow

- Keep changes focused and logically grouped.
- Inspect `git status` and `git diff` before committing.
- Do not overwrite unrelated user changes.
- Do not commit secrets, generated artifacts, or temporary files.
- Use descriptive commit messages.
- Do not commit or push without the user's explicit instruction.
- Verify the final Git status after committing.

## Working Principles

1. Inspect existing code before changing it.
2. Understand the complete affected flow.
3. Prefer minimal, reliable solutions.
4. Preserve existing behavior unless a change is requested.
5. Avoid speculative refactoring.
6. Do not invent project features or implementation details.
7. Explain important tradeoffs when necessary.
8. Prioritize correctness, security, maintainability, and simplicity.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
