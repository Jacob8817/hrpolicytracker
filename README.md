# HR PolicyTracker

**Enterprise policy lifecycle management and employee compliance tracking**

HR PolicyTracker is a full-stack web application for managing HR policies, controlling policy versions, recording employee acknowledgements and tracking policy review deadlines. It demonstrates role-based workflows, relational data modelling, secure document-access patterns and auditability.

## Key capabilities

- Policy creation, editing and archival.
- Immutable published policy versions and version-specific employee acknowledgements.
- Role-based access for administrators, HR, legal, managers and employees.
- Department-scoped policy visibility and acknowledgement analytics.
- Private document storage with short-lived S3-compatible presigned URLs.
- Review dashboards, reminder logging and audit records.

## Architecture

```mermaid
flowchart LR
    UI[Next.js and Material UI] --> API[App Router API]
    API --> AUTH[NextAuth and RBAC]
    API --> DB[(PostgreSQL via Prisma)]
    API --> B2[Private Backblaze B2 storage]
```

**Stack:** Next.js 16, React 19, Material UI, PostgreSQL, Prisma, NextAuth, Zustand, Zod, React Hook Form and Backblaze B2.

## Local setup

Prerequisites: Node.js compatible with Next.js 16, a PostgreSQL database and a private Backblaze B2 bucket for document storage.

```bash
git clone https://github.com/Jacob8817/hrpolicytracker.git
cd hrpolicytracker/hrpolicytracker
npm ci
```

Configure the database, authentication secret and B2 credentials using the variable names in the [application documentation](hrpolicytracker/README.md). Keep environment files and credentials local; use a development database for seeding.

```bash
npm run db:generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Open http://localhost:3000/login.

## Repository layout

| Path | Purpose |
| --- | --- |
| `hrpolicytracker/app/` | Dashboard, authentication and API routes |
| `hrpolicytracker/components/` | Forms, layout and UI components |
| `hrpolicytracker/lib/` | Authorization, policies, storage and audit services |
| `hrpolicytracker/prisma/` | Database schema, migrations and seed data |

## Documentation and checks

- [Application setup, roles and API reference](hrpolicytracker/README.md)
- [Architecture documentation](hrpolicytracker/docs/architecture/README.md)

From the application directory, run `npm run lint` and `npm run build`.

## Project scope

This is an MVP. The manual reminder action records an audit event rather than sending an email. Production deployment requires independent security review, private credentials, operational monitoring and a real notification integration if needed.
