# Phase 04 – CRM & Sales Pipeline
# TELECENTRIX Development Prompt

## Context
Phase 04 of TELECENTRIX. Auth and CMS phases are complete.
CRM stub exists at `src/app/(dashboard)/crm/page.tsx`.
Prisma models: Client, Contact, Note, Task are defined.
Validation schemas exist in `src/lib/validations/crm.ts`.

## Phase 04 Tasks

### 1. CRM Overview (`/dashboard/crm`)
Stats: total clients, active clients, prospects, pipeline value
Quick actions: Add client, Add contact, View pipeline
Recent clients list (last 5 added)

### 2. Client List (`/dashboard/crm/clients`)
- Table: company name, industry, status badge, contract value, assigned to, created date
- Search by company name
- Filter by status (PROSPECT, ACTIVE, INACTIVE, CHURNED, PARTNER)
- Pagination (20 per page)
- "Add Client" button → modal or `/crm/clients/new`
- Row click → client detail page

### 3. Client Detail (`/dashboard/crm/clients/[id]`)
Tabbed layout:
- **Overview**: company info, key contacts, recent notes
- **Contacts**: list + add contact form
- **Notes**: timeline of notes + add note form
- **Appointments**: linked appointments
- **Tasks**: linked tasks
- **Activity**: full activity log for this client

### 4. Pipeline Board (`/dashboard/crm/pipeline`)
- Kanban board with columns: Prospect → Contacted → Qualified → Proposal → Negotiating → Won/Lost
- Client cards with company name, value, assigned agent
- Drag-and-drop to change status (use `@dnd-kit/core`)
- Quick-add card per column

### 5. Contacts (`/dashboard/crm/contacts`)
- All contacts across all clients
- Search by name/email
- Link to parent client

### 6. Proposals (`/dashboard/crm/proposals`)
- List proposals with status and value
- Create proposal: client, title, value, description, valid until
- Status: DRAFT, SENT, ACCEPTED, REJECTED
- Simple PDF-ready view

### 7. API Routes
- `GET/POST /api/clients`
- `GET/PATCH/DELETE /api/clients/[id]`
- `GET/POST /api/clients/[id]/contacts`
- `GET/POST /api/clients/[id]/notes`
- `PATCH /api/clients/[id]/status` — pipeline stage update
- `GET/POST /api/tasks`
- `PATCH /api/tasks/[id]`

## Completion Requirements
- [ ] Client list with search, filter, pagination
- [ ] Client detail with all tabs functional
- [ ] Pipeline Kanban board with drag-and-drop
- [ ] Contacts management
- [ ] Notes timeline
- [ ] Tasks with assignment
- [ ] All CRUD operations work
- [ ] Proper loading and empty states
