# Component Patterns — NanMail

## UI stack

- shadcn/ui components in `components/ui/`.
- Tailwind CSS v4.
- Icons: lucide-react.
- Toasts: sonner (`toast` from `sonner`).
- Forms: React Hook Form + Zod (when needed). Simple forms use controlled state.
- Data fetching: SWR with 10s polling for inbox.

## Layout

- Three columns: Sidebar (folders) | MessageList (w-80) | MessageViewer (flex-1).
- Responsive: on mobile, list/viewer toggle via `mobileView` state.

## Conventions

- Destructive actions use AlertDialog (future) / confirm via Dialog.
- Notifications via `toast.success` / `toast.error`.
- Buttons always from `components/ui/button`.
- No `window.alert/confirm/prompt`.
