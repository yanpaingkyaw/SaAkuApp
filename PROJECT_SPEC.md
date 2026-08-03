# PROJECT_SPEC.md — Sa A-ku

## Overview

**Sa A-ku** is a focused AI paraphrasing web app. Users paste text, choose a rewrite mode, tone, and strength, then receive a rewritten version via OpenRouter. History is stored locally in the browser; the server only receives text when the user explicitly requests a paraphrase.

| Item | Value |
|------|--------|
| Product name | Sa A-ku |
| Package name | `saaku-app` |
| Version | `0.1.0` |
| App type | Single-page Next.js paraphrasing workspace |
| AI provider | OpenRouter (`/api/v1/chat/completions`) |
| Default model | `openai/gpt-5.2` (overridable via env) |

---

## Goals

- Provide a clean, controllable paraphrasing workspace (mode, tone, strength).
- Preserve original meaning while improving clarity, style, or length.
- Keep the API key server-side; never expose OpenRouter credentials to the browser.
- Keep rewrite history local (browser `localStorage`) for privacy and simplicity.
- Ship an MVP that an AI coding agent can extend with minimal ambiguity.

## Non-goals

- User accounts, authentication, or multi-device sync.
- Persistent server-side storage or a database.
- Billing, usage quotas UI, or organization/team features.
- Multi-language UI localization (input language is model-dependent).
- Real-time collaborative editing.
- Offline paraphrasing without an API call.

---

## Functionality

### Core features (implemented)

| Feature | Description |
|---------|-------------|
| Paraphrase | Rewrite input text via `POST /api/paraphrase` using OpenRouter |
| Rewrite modes | `standard`, `fluency`, `formal`, `creative`, `shorten`, `expand` |
| Tone control | `Neutral`, `Confident`, `Friendly`, `Academic`, `Professional`, `Simple` |
| Strength control | Integer slider `1`–`5` (1 = minimal change, 5 = substantial rephrasing) |
| Dual editors | Original + Rewrite panels with word/character counts |
| Copy output | Copy rewritten text to clipboard |
| Swap panels | Swap original and rewrite text |
| Sample / clear input | Load sample text or clear the original panel |
| Local history | Persist up to 8 recent rewrites in `localStorage` (`rewrite-studio-history`) |
| Restore history | Click a history item to restore input, output, mode, tone, and strength |
| Provider status | Show active model name after a successful rewrite |
| Input validation | Reject empty text; reject text longer than 5,000 characters |

### Mode behavior

| Mode | Instruction intent |
|------|--------------------|
| `standard` | Clear, natural wording; preserve meaning |
| `fluency` | Improve flow, grammar, clarity, readability |
| `formal` | Professional, polished, formal style |
| `creative` | More expressive language; keep core meaning |
| `shorten` | More concise without losing important meaning |
| `expand` | Add helpful clarity/detail; do not invent unsupported facts |

### User stories

1. **As a writer**, I want to paste draft text and rewrite it in a chosen style so my prose is clearer without changing meaning.
2. **As a student**, I want formal or academic tone options so I can adapt wording for assignments.
3. **As a user**, I want a strength slider so I can control how aggressive the rewrite is.
4. **As a privacy-conscious user**, I want history kept in my browser so past rewrites are not stored on a server.
5. **As a user**, I want to copy or swap rewritten text so I can iterate quickly.

### Functional requirements

1. The UI MUST allow entering/editing original text and viewing/editing rewritten text.
2. The UI MUST expose mode, tone, and strength controls before paraphrase.
3. Paraphrase MUST call the server API; the browser MUST NOT call OpenRouter directly.
4. The API MUST validate JSON body, non-empty text, and max length (5,000 chars).
5. The API MUST build a system prompt from mode + tone + strength and return only rewritten text from the model.
6. On success, the UI MUST display output, update model status, and prepend an entry to local history (max 8).
7. On error, the UI MUST show a readable error message and not corrupt history.
8. History MUST persist across page reloads via `localStorage`.

### Non-functional requirements

| Area | Requirement |
|------|-------------|
| Latency | Single request/response; show loading state while waiting |
| Privacy | No server-side persistence of user text; history is client-only |
| Security | `OPENROUTER_API_KEY` only on server; never sent to client |
| Reliability | Map OpenRouter/network failures to clear HTTP errors (`502`, provider status, etc.) |
| Accessibility | Icon controls expose `aria-label` / `title`; mode group has `aria-label` |
| Responsiveness | Layout adapts from mobile single-column to desktop dual-pane |
| Input limits | Max **5,000** characters per paraphrase request |
| History limits | Max **8** items in local history |

---

## Architecture

### High-level system

```mermaid
flowchart LR
  Browser["Browser UI<br/>ParaphraserApp"]
  API["Next.js Route<br/>POST /api/paraphrase"]
  OR["OpenRouter<br/>Chat Completions"]
  LS["localStorage<br/>rewrite-studio-history"]

  Browser -->|"JSON: text, mode, tone, strength"| API
  API -->|"Bearer OPENROUTER_API_KEY"| OR
  OR -->|"rewritten text + usage"| API
  API -->|"output, model, usage"| Browser
  Browser -->|"persist history"| LS
```

### Component layout

```text
src/
├── app/
│   ├── layout.tsx          # Root layout, metadata, fonts
│   ├── page.tsx            # Home → ParaphraserApp
│   ├── globals.css         # Theme / background styles
│   └── api/
│       └── paraphrase/
│           └── route.ts    # Paraphrase API (OpenRouter proxy)
└── components/
    └── paraphraser-app.tsx # Client UI (editors, controls, history)
```

### Request flow

1. User configures mode / tone / strength and clicks **Paraphrase**.
2. Client `fetch`es `POST /api/paraphrase` with `{ text, mode, tone, strength }`.
3. Route handler validates input and reads env (`OPENROUTER_API_KEY`, optional model/site/app name).
4. Handler builds a system instruction and calls OpenRouter chat completions.
5. Handler returns `{ output, model, usage? }` or an `{ error }` with appropriate status.
6. Client updates the rewrite panel, model badge, and local history.

### Architecture decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Next.js App Router | Server route for API key isolation + React UI |
| AI gateway | OpenRouter | Model flexibility without coupling to one vendor SDK |
| State | React local state + `localStorage` | MVP; no auth/DB required |
| History storage | Client-only | Privacy and zero backend storage cost |
| Styling | Tailwind CSS v4 | Utility-first, matches existing UI |

### Data model (client history)

No database. Client history item shape:

```ts
type HistoryItem = {
  id: string;          // crypto.randomUUID()
  input: string;
  output: string;
  mode: "standard" | "fluency" | "formal" | "creative" | "shorten" | "expand";
  tone: string;
  strength: number;    // 1–5
  createdAt: string;   // ISO timestamp
};
```

Storage key: `rewrite-studio-history`  
Retention: last **8** unique-by-output items (newest first).

---

## Tech Stack

| Layer | Technology | Version / notes |
|-------|------------|-----------------|
| Runtime | Node.js | Via Next.js scripts |
| Framework | Next.js | `16.2.6` (App Router) |
| UI library | React / React DOM | `19.2.4` |
| Language | TypeScript | `^5` |
| Styling | Tailwind CSS | `^4` (`@tailwindcss/postcss`) |
| Icons | lucide-react | `^1.14.0` |
| Fonts | Geist / Geist Mono | via `next/font/google` |
| Lint | ESLint + eslint-config-next | `9` / `16.2.6` |
| AI provider | OpenRouter HTTP API | Chat Completions |
| Default model | `openai/gpt-5.2` | Env-overridable |

### Environment variables

Defined in `.env.example`:

| Variable | Required | Purpose |
|----------|----------|---------|
| `OPENROUTER_API_KEY` | Yes (for paraphrase) | Server-side OpenRouter auth |
| `OPENROUTER_MODEL` | No | Model id (default `openai/gpt-5.2`) |
| `OPENROUTER_SITE_URL` | No | Sent as `HTTP-Referer` |
| `OPENROUTER_APP_NAME` | No | Sent as `X-OpenRouter-Title` (default branding: Sa A-ku) |

### Scripts

| Script | Command |
|--------|---------|
| Dev | `npm run dev` |
| Build | `npm run build` |
| Start | `npm run start` |
| Lint | `npm run lint` |

---

## API Spec

### `POST /api/paraphrase`

**Request**

```json
{
  "text": "Clear writing helps readers understand ideas faster.",
  "mode": "fluency",
  "tone": "Professional",
  "strength": 3
}
```

| Field | Type | Default | Rules |
|-------|------|---------|-------|
| `text` | string | — | Required after trim; max 5,000 chars |
| `mode` | string | `standard` | One of the six modes; invalid → default |
| `tone` | string | `Neutral` | Non-empty string |
| `strength` | number | `3` | Clamped/rounded to integer `1`–`5` |

**Success `200`**

```json
{
  "output": "Rewritten text...",
  "model": "openai/gpt-5.2",
  "usage": {
    "promptTokens": 120,
    "completionTokens": 80,
    "totalTokens": 200
  }
}
```

**Errors**

| Status | When |
|--------|------|
| `400` | Invalid JSON, or empty text |
| `413` | Text exceeds 5,000 characters |
| `500` | Missing `OPENROUTER_API_KEY` |
| `502` | Empty model response or network failure to OpenRouter |
| (upstream) | OpenRouter non-OK responses forwarded with provider message when available |

### OpenRouter call parameters

| Param | Value |
|-------|--------|
| Endpoint | `https://openrouter.ai/api/v1/chat/completions` |
| `temperature` | `min(1, 0.25 + strength * 0.1)` |
| `max_tokens` | `1800` |
| System message | Mode + tone + strength instruction; return rewritten text only |
| User message | Original input text |

---

## UI / User Flows

### Primary flow

```mermaid
flowchart TD
  A[Open app] --> B[Edit original text]
  B --> C[Choose mode / tone / strength]
  C --> D[Click Paraphrase]
  D --> E{API success?}
  E -->|Yes| F[Show rewrite + save history]
  E -->|No| G[Show error message]
  F --> H[Copy / swap / restore history]
```

### Screens (MVP)

Single screen workspace:

1. **Header** — brand logo, product blurb, provider/model status  
2. **Controls** — mode chips, tone select, strength range  
3. **Editors** — Original and Rewrite textareas with stats/actions  
4. **Action bar** — status message + Paraphrase CTA  
5. **History** — local rewrite cards with clear/restore  

### UI states

| State | Behavior |
|-------|----------|
| `idle` | Privacy note; waiting for user action |
| `loading` | Spinner on CTA; rewrite panel read-only |
| `success` | Success message; history updated |
| `error` | Red error text from API/client validation |

---

## AI Workflow

1. Map UI controls → system instruction (`buildInstruction`).
2. Send system + user messages to OpenRouter.
3. Expect plain rewritten text only (no labels/markdown fences).
4. Surface model id and optional token usage to the client.
5. Do not add unsupported facts on `expand`; preserve meaning across modes.

**Assumption:** Output quality and language handling depend on the configured OpenRouter model; the app does not post-process model text beyond trim.

---

## Security Considerations

- Store `OPENROUTER_API_KEY` only in server environment variables.
- Proxy all model calls through `/api/paraphrase`.
- Validate and bound input length to reduce abuse/cost risk.
- Do not log user text in this MVP (no logging layer implemented).
- Client history may contain sensitive drafts — document that clearing history is user responsibility.
- No auth in MVP: anyone who can reach the deployed app can consume API quota if the key is configured.

**Open hardening items (not yet implemented):** rate limiting, abuse protection, request size middleware beyond route checks, CSP headers, and auth/API keys for end users.

---

## Implementation Plan (current baseline)

MVP is already scaffolded. Suggested next milestones if extending:

| Phase | Scope |
|-------|--------|
| P0 | Documented baseline (this spec) |
| P1 | Rate limiting / basic abuse protection |
| P2 | Optional export/download of rewrite |
| P3 | Optional multi-language UI or detected-language display |
| P4 | Auth + server history (only if product requires sync) |

---

## Development Tasks (agent-ready backlog seeds)

1. **Keep API and UI modes in sync** — `MODES` in `route.ts` and `modes` in `paraphraser-app.tsx` must stay aligned.  
   - Files: `src/app/api/paraphrase/route.ts`, `src/components/paraphraser-app.tsx`  
   - Verify: invalid mode falls back to `standard`; UI only offers supported modes.

2. **Env setup** — copy `.env.example` → `.env.local`, set `OPENROUTER_API_KEY`.  
   - Verify: paraphrase succeeds; missing key returns `500` with clear message.

3. **Regression check** — empty input, >5000 chars, success path, history restore/clear.  
   - Verify: UI states and status codes match this spec.

---

## Acceptance Criteria (product baseline)

- [x] User can paraphrase text with mode, tone, and strength.
- [x] OpenRouter key remains server-side.
- [x] Local history stores up to 8 items and survives reload.
- [x] API rejects empty/oversized input with clear errors.
- [x] UI shows loading, success, and error states.
- [x] Project package name is `saaku-app`; product branding is **Sa A-ku**.

---

## Open Questions

1. Should future versions add authentication or keep the app fully anonymous?
2. Is 5,000 characters the long-term product limit, or should it scale with model context?
3. Should token usage be shown in the UI (currently returned by API but not prominently displayed)?
4. Preferred production deployment target (e.g. Vercel) and domain for `OPENROUTER_SITE_URL`?
5. Should history be exportable or encrypted at rest in `localStorage`?
6. Are there brand/legal constraints on storing or transmitting user text to OpenRouter?

## Assumptions

- README bootstrap text is generic; product behavior is defined by the implemented paraphraser UI/API.
- “Sa A-ku” / “Sa A-ku” branding in metadata and env defaults is intentional product naming.
- No backend database is planned for MVP.
- Model choice may change via `OPENROUTER_MODEL` without UI code changes.
)
