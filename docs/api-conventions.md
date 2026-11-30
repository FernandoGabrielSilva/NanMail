# API Conventions — NanMail

## Routes

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/[...nextauth] | NextAuth handlers |
| POST | /api/register | Create user account |
| POST | /api/send | Send email via Resend |
| POST | /api/inbound | Resend webhook (email.received) |
| GET | /api/messages?folder=INBOX | List messages |
| GET | /api/messages/:id | Get message + attachments |
| PATCH | /api/messages/:id | Update read/starred/folder |
| DELETE | /api/messages/:id | Move to trash (or delete if already trash) |

## Conventions

- All routes except `/api/inbound` and `/api/auth/*` require an authenticated session (checked via `auth()`).
- JSON request/response. Errors return `{ error, ... }` with appropriate HTTP status.
- Validation with Zod at boundaries.
- Webhook signature verified with Svix before processing.
- Idempotency: inbound skips messages already stored (by `resendId`).
