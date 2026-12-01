# Phase 05 – Appointment Booking
# Phase 06 – Solar Client Portal
# Phase 07 – Events Management
# TELECENTRIX Development Prompts

---

# Phase 05 – Appointment Booking

## Tasks

### 1. Appointments List (`/dashboard/appointments`)
- Table: title, client, staff, date/time, type badge, status badge
- Filter by status, type, date range
- Quick status update (confirm, complete, cancel)

### 2. Calendar View (`/dashboard/appointments/calendar`)
- Month/week/day toggle
- Color-coded by type
- Click day to create appointment
- Click event to view/edit

### 3. New Appointment (`/dashboard/appointments/new`)
- Form: title, type, client (searchable select), staff, start/end datetime, location, notes
- Validation with `src/lib/validations/scheduling.ts`

### 4. Public Booking Page (`/book/[staffSlug]`)
- Staff profile + available slots
- Date picker → time slot selection
- Booking form: name, email, phone, notes
- Confirmation page with calendar invite link

### 5. API Routes
- `GET/POST /api/appointments`
- `GET/PATCH/DELETE /api/appointments/[id]`
- `GET /api/appointments/availability?staffId=&date=`
- `POST /api/appointments/[id]/confirm`
- `POST /api/appointments/[id]/cancel`

---

# Phase 06 – Solar Client Portal

## Tasks

### 1. Solar Dashboard (`/dashboard/solar`)
Stats: total leads, by status, conversion rate, pipeline value

### 2. Lead Management (`/dashboard/solar/leads`)
- Table with status pipeline: NEW → CONTACTED → QUALIFIED → PROPOSAL → NEGOTIATING → WON/LOST
- Lead detail: contact info, property details, system size, monthly bill
- Assign to agent
- Add notes, update status

### 3. Public Lead Intake (`/solar/quote`)
- Multi-step form: contact info → property details → energy usage → submit
- Stores as SolarLead with status NEW
- Confirmation email to lead

### 4. Projects (`/dashboard/solar/projects`)
- Post-sale project tracking
- Milestones: Survey → Design → Permit → Installation → Inspection → Complete
- Progress bar per project

### 5. Partner Portal (`/dashboard/solar/partners`)
- Partner list (clients with PARTNER status)
- Assign leads to partners
- Partner performance metrics

### 6. API Routes
- `GET/POST /api/solar/leads`
- `GET/PATCH /api/solar/leads/[id]`
- `PATCH /api/solar/leads/[id]/status`
- `GET/POST /api/solar/projects`

---

# Phase 07 – Events Management

## Tasks

### 1. Events Dashboard (`/dashboard/events`)
Stats: upcoming events, total registrations, revenue
List of all events with status

### 2. Create/Edit Event (`/dashboard/events/new`, `/dashboard/events/[id]`)
- Form: title, description, venue, address, start/end date, capacity, price, cover image
- Publish/unpublish toggle
- Slug auto-generated from title

### 3. Event Detail + Attendees (`/dashboard/events/[id]`)
- Event info + edit button
- Attendee list: name, email, company, registration date, check-in status
- Export attendees CSV
- QR code check-in scanner (camera API)

### 4. Public Events (`/home/events`, `/home/events/[slug]`)
- Events listing with upcoming filter
- Event detail with registration form
- Confirmation page with QR ticket

### 5. QR Ticket Generation
- Generate unique QR code per registration (encode registrationId)
- Email ticket to registrant
- Check-in endpoint validates QR

### 6. API Routes
- `GET/POST /api/events`
- `GET/PATCH/DELETE /api/events/[id]`
- `POST /api/events/[id]/register`
- `POST /api/events/[id]/checkin` — validate QR, mark checked in
- `GET /api/events/[id]/attendees`

## Completion Requirements (all three phases)
- [ ] Appointments: full CRUD, calendar view, public booking
- [ ] Solar: lead pipeline, project tracking, partner portal
- [ ] Events: create/manage events, registration, QR tickets
- [ ] All public-facing pages are mobile-responsive
- [ ] Email notifications on key actions
