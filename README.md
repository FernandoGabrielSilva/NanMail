# NanMail — Self-hosted Webmail on Vercel

Gmail-like webmail for your own domain, deployed on Vercel. Sending and receiving
are handled by [Resend](https://resend.com) (HTTP API + webhooks). Storage is
Neon Postgres via Prisma. Auth via NextAuth.js (Auth.js).

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Prisma + Neon Postgres
- NextAuth.js v5 (Credentials)
- Resend (send + inbound webhooks)
- SWR (polling)

## Local setup

```bash
npm install
cp .env.example .env.local
# fill in DATABASE_URL, AUTH_SECRET, RESEND_API_KEY, RESEND_WEBHOOK_SECRET
npx prisma generate
npx prisma db push
npm run db:seed   # creates admin@example.com / changeme123 (override via SEED_* env)
npm run dev
```

Open http://localhost:3000 and sign in.

## Environment variables

See `.env.example`.

## Step-by-step: Resend + DNS on Vercel

### 1. Create a Resend account and verify your domain

1. Sign up at https://resend.com.
2. Go to **Domains** → **Add Domain**. Enter your domain (e.g. `mail.yourdomain.com` or `yourdomain.com`).
3. Resend shows the DNS records you must add (MX, SPF, DKIM, and optionally DMARC).

### 2. Add DNS records on Vercel

1. In Vercel, open your project → **Settings** → **Domains** (or the DNS tab for the domain).
2. Add the records Resend provided:
   - **MX** record pointing to Resend's inbound host (e.g. `inbound-smtp...` or Resend's MX target) with the priority given.
   - **TXT (SPF)**: `v=spf1 include:amazonses.com ~all` (or Resend's exact value).
   - **TXT (DKIM)**: the `resend._domainkey` (or similar) CNAME/TXT record Resend generates.
   - **TXT (DMARC)** (recommended): `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com`.
3. Wait for DNS propagation (minutes to a few hours). Resend will show the domain as **Verified**.

### 3. Configure the inbound webhook

1. In Resend, go to **Webhooks** → **Add Webhook**.
2. Endpoint URL: `https://your-app.vercel.app/api/inbound`
3. Select event: `email.received`.
4. Copy the signing secret (starts with `whsec_`) and set it as `RESEND_WEBHOOK_SECRET` in Vercel env vars.

### 4. Set environment variables on Vercel

In Vercel project → **Settings** → **Environment Variables**, add:

- `DATABASE_URL` (Neon connection string)
- `AUTH_SECRET` (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL` (your production URL)
- `RESEND_API_KEY`
- `RESEND_WEBHOOK_SECRET`

### 5. Deploy

```bash
vercel --prod
```

Or push to your connected Git repository.

## Neon Postgres setup

1. Create a project at https://neon.tech.
2. Copy the connection string (with `?sslmode=require`).
3. Set as `DATABASE_URL`.
4. Run `npx prisma db push` (locally with the prod URL, or via Vercel build step).

## Notes on Vercel limits

- Hobby plan: 10s function timeout. Large attachments are stored only as signed URLs (metadata in DB), not downloaded/processed in the function.
- No persistent SMTP/IMAP connections; all email I/O goes through Resend's HTTP API + webhooks.
- Inbox updates rely on SWR polling (10s) since Vercel is serverless.

## License

MIT
# NanMail
