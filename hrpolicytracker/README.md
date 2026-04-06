# HR PolicyTracker

HR PolicyTracker is a Next.js App Router MVP for managing HR policies with immutable versioning, employee acknowledgements, review reminders, secure document storage through Backblaze B2, and audit logging.

## Stack

- Next.js 16 App Router with JavaScript/JSX only
- NextAuth credentials authentication
- PostgreSQL + Prisma ORM
- Material UI dashboard UI
- Zustand for UI state and dark mode preference
- Zod + React Hook Form validation
- Backblaze B2 S3-compatible presigned upload/download flow

## Implemented scope

- Policy repository with create, read, update, and archive flows
- Immutable policy versions after publish
- Role-based access control for `ADMIN`, `HR`, `LEGAL`, `MANAGER`, and `EMPLOYEE`
- Secure presigned upload and download endpoints for private B2 objects
- Employee acknowledgements tied to a specific `policyVersionId`
- Review dashboards for due and overdue policies
- Manual reminder logging endpoint and UI action
- Audit log capture for policy, version, storage, acknowledgement, and reminder events
- Persistent dark mode and profile avatars for seeded users

## RBAC choices

- `ADMIN`: full access
- `HR`: manage policies and versions, view acknowledgements, send reminders, view audit logs
- `LEGAL`: can view policy admin pages and manage versions for all policies, but cannot create/archive policies
- `MANAGER`: can view published accessible policies and department-scoped acknowledgement analytics
- `EMPLOYEE`: can view accessible published policies, acknowledge versions, and see personal acknowledgement history

## Key paths

- App routes: `app/`
- REST APIs: `app/api/`
- Shared helpers: `lib/`
- Prisma schema: `prisma/schema.prisma`
- Seed script: `prisma/seed.js`
- Initial SQL migration: `prisma/migrations/0001_init/migration.sql`
- User image migration: `prisma/migrations/0002_user_profile_image/migration.sql`
- Auth gate: `proxy.js`

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values.

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hrpolicytracker?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"

B2_S3_ENDPOINT="https://s3.us-west-000.backblazeb2.com"
B2_REGION="us-west-000"
B2_ACCESS_KEY_ID="your-b2-key-id"
B2_SECRET_ACCESS_KEY="your-b2-application-key"
B2_BUCKET="hr-policytracker-private"

SEED_DEFAULT_PASSWORD="ChangeMe123!"
```

## Backblaze B2 notes

- Use a private bucket.
- Do not make policy documents public.
- The app only stores object metadata and `documentKey` in Postgres.
- Upload keys follow this format:

```text
policies/{policyId}/versions/{versionId}/{timestamp}-{sanitizedFileName}
```

- Upload and download URLs are short-lived presigned URLs with a 10 minute expiry.
- The seed script creates published versions without uploaded B2 files. Use the admin version screen to upload a real document before testing downloads.

## Local setup

1. Install dependencies.

```bash
npm install
```

2. Create a PostgreSQL database and update `DATABASE_URL`.

3. Create `.env.local` from `.env.example`.

4. Generate the Prisma client.

```bash
npm run db:generate
```

5. Apply migrations.

```bash
npx prisma migrate deploy
```

For local development you can also use:

```bash
npm run db:migrate
```

6. Seed sample users, policies, versions, acknowledgements, and audit logs.

```bash
npm run db:seed
```

7. Start the app.

```bash
npm run dev
```

8. Open `http://localhost:3000/login`.

## Seeded users

All seeded users use `SEED_DEFAULT_PASSWORD` or `ChangeMe123!` if that variable is unset.

- `admin@hrpolicytracker.local` (`ADMIN`, `People Ops`)
- `hr@hrpolicytracker.local` (`HR`, `People Ops`)
- `legal@hrpolicytracker.local` (`LEGAL`, `Legal`)
- `manager@hrpolicytracker.local` (`MANAGER`, `Engineering`)
- `employee@hrpolicytracker.local` (`EMPLOYEE`, `Engineering`)
- `finance@hrpolicytracker.local` (`EMPLOYEE`, `Finance`)
- `sales.manager@hrpolicytracker.local` (`MANAGER`, `Sales`)
- `sales@hrpolicytracker.local` (`EMPLOYEE`, `Sales`)
- `security.manager@hrpolicytracker.local` (`MANAGER`, `Security`)
- `it@hrpolicytracker.local` (`EMPLOYEE`, `IT`)
- `product@hrpolicytracker.local` (`EMPLOYEE`, `Product`)
- `operations@hrpolicytracker.local` (`EMPLOYEE`, `Operations`)
- `marketing@hrpolicytracker.local` (`EMPLOYEE`, `Marketing`)

## Creating more users

This MVP does not include user administration UI. Create users through Prisma Studio or SQL.

Open Prisma Studio:

```bash
npx prisma studio
```

When creating a user manually:

- `email` must be unique
- `passwordHash` must be a bcrypt hash
- `role` must be one of the five enum values
- `department` is important for restricted policy access and manager analytics scope
- `image` can point to a public path such as `/avatars/employee.svg`

To generate a bcrypt hash quickly in Node:

```bash
node -e "require('bcryptjs').hash('ChangeMe123!', 12).then(console.log)"
```

## API summary

- `GET /api/me`
- `GET, POST /api/policies`
- `GET, PATCH /api/policies/:id`
- `POST /api/policies/:id/archive`
- `GET, POST /api/policies/:id/versions`
- `GET, PATCH /api/versions/:versionId`
- `POST /api/versions/:versionId/publish`
- `POST /api/storage/presign-upload`
- `POST /api/storage/presign-download`
- `GET, POST /api/acknowledgements`
- `GET /api/reviews/due?days=30`
- `POST /api/reviews/:versionId/send-reminder`
- `GET /api/audit`

All route handlers use Zod validation and return either:

```json
{ "data": { } }
```

or:

```json
{ "error": { "code": "...", "message": "..." } }
```

## Review reminders and scheduling

This MVP intentionally keeps reminders simple.

- The dashboard uses `GET /api/reviews/due?days=30` or another day window.
- The "Send reminder" button does not send email; it records an audit event.
- To automate reminders, run an external cron job that calls the due endpoint, decides what to notify on, and then POSTs to `/api/reviews/:versionId/send-reminder`.

Example cron-friendly flow:

1. Call `GET /api/reviews/due?days=30` with an authenticated HR/Admin session.
2. Loop over returned versions that need action.
3. Send your real email or Slack notification outside this app.
4. POST to `/api/reviews/:versionId/send-reminder` so the audit trail stays complete.

## Verification

Run these checks locally after setting env vars and applying migrations:

```bash
npm run lint
npm run build
```