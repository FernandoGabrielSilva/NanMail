# Architecture — NanMail

## Overview

NanMail is a self-hosted webmail (Gmail-like) deployed on Vercel. Because Vercel does not host SMTP/IMAP servers, email transport is delegated to Resend (HTTP API for sending, webhooks for receiving). The app is a Next.js 16 (App Router) + TypeScript frontend with a serverless backend (Route Handlers) and Neon Postgres via Prisma.

## Layers

- **UI (client components)**: `app/inbox/page.tsx`, `components/inbox/*` — three-column layout (sidebar folders, message list, reading pane). SWR polling (10s) for inbox updates.
- **Route Handlers (server)**: `app/api/*` — send, inbound webhook, messages CRUD, auth, register.
- **Auth**: NextAuth v5 (Auth.js) with Credentials provider + Prisma adapter, JWT sessions. Protected via `proxy.ts`.
- **Data**: Prisma + Neon Postgres. Models: `User`, `Account`, `Session`, `VerificationToken`, `Message`, `Attachment`.
- **Email transport**: Resend SDK (`lib/resend.ts`). Sending via `/api/send`. Receiving via `/api/inbound` (Svix signature verification).

## Data flow

- Outbound: Compose dialog → POST `/api/send` → Resend API → store `Message` (folder SENT).
- Inbound: Resend receives mail on configured domain → POST `/api/inbound` (webhook) → verify Svix signature → resolve owning user by `to` address → store `Message` (folder INBOX) + attachments metadata.
- Read: Inbox polls `/api/messages?folder=...` every 10s. Opening a message PATCHes `isRead=true`.

## Shared modules

- `lib/prisma.ts` — Prisma client singleton.
- `lib/resend.ts` — lazy Resend client.
- `lib/utils.ts` — cn helper (shadcn).
- `auth.ts` — NextAuth config.
- `proxy.ts` — route protection.

## Constraints

- Vercel Function timeout (10s Hobby). Large attachments are stored only as signed URLs, not downloaded.
- No persistent SMTP/IMAP connections.
