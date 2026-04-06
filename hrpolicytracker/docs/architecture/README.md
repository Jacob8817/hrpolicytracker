# Architecture Diagram

Files:

- `docs/architecture/hr-policytracker-architecture.svg`: print-ready architecture diagram for the project
- `docs/architecture/hr-policytracker-architecture.mmd`: editable Mermaid source

## Suggested Print Setup

- Paper size: `A2`
- Orientation: `Landscape`
- Keep it as a vector export if possible
- If you open the SVG in Figma, Illustrator, Inkscape, or a browser, scale it proportionally and do not rasterize unless required

## Recommended Use

- Use the SVG for the final printed sheet
- Use the Mermaid file if you want to simplify, recolor, or rearrange the diagram quickly before submission

## What The Diagram Covers

- Actors and role groups
- Next.js App Router frontend pages
- React client-side UI layer
- Authentication, routing protection, RBAC, and validation
- Route Handlers and domain/service libraries
- Prisma and PostgreSQL data layer
- Backblaze B2 private file storage flow
- Operations layer: env vars, migrations, and seed data