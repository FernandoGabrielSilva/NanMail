# Data Model — NanMail

## Models

- `User` — account owner (email unique). Holds password hash for Credentials auth.
- `Account`, `Session`, `VerificationToken` — NextAuth Prisma adapter tables.
- `Message` — email metadata (from, to, subject, text, html, resendId, folder, isRead, isStarred, hasAttachments, receivedAt). Indexed by (userId, folder) and (userId, receivedAt).
- `Attachment` — metadata only (filename, contentType, size, url). Large payloads are not stored; only signed URLs from Resend.

## Folders (enum)

INBOX, SENT, TRASH, ARCHIVE, DRAFTS.

## Notes

- Anexos grandes não são armazenados no banco; apenas metadados e URLs assinadas.
- `resendId` é único para idempotência do webhook.
