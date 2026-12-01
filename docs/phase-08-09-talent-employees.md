# Phase 08 – 8Star Talent
# Phase 09 – Employee Management
# TELECENTRIX Development Prompts

---

# Phase 08 – 8Star Talent

## Tasks

### 1. Jobs Dashboard (`/dashboard/jobs`)
Stats: open positions, total applications, hired this month, time-to-hire
List of all jobs with status badges

### 2. Job Management (`/dashboard/jobs/new`, `/dashboard/jobs/[id]`)
- Create/edit job: title, department, location, type, description, requirements[], benefits[]
- Salary range (optional)
- Closing date
- Publish/unpublish toggle
- Slug auto-generated

### 3. Application Board (`/dashboard/jobs/[id]/applications`)
- Kanban: APPLIED → SCREENING → INTERVIEW → ASSESSMENT → OFFER → HIRED/REJECTED
- Applicant cards: name, email, applied date
- Click card → applicant detail modal
- Drag to change status

### 4. Applicant Detail
- Full application info
- Resume link
- Cover letter
- Notes field
- Status update
- Schedule interview (links to appointments)

### 5. Public Careers Page (`/careers`)
- Job listings with search and filter (type, department, location)
- Company culture section
- Benefits section

### 6. Job Detail + Apply (`/careers/[slug]`)
- Full job description
- Requirements and benefits
- Apply form: name, email, phone, cover letter, resume URL
- Success confirmation

### 7. API Routes
- `GET/POST /api/jobs`
- `GET/PATCH/DELETE /api/jobs/[id]`
- `GET /api/jobs/[id]/applications`
- `POST /api/jobs/[id]/apply` — public, no auth
- `PATCH /api/jobs/[id]/applications/[appId]` — update status

---

# Phase 09 – Employee Management

## Tasks

### 1. Employee Directory (`/dashboard/employees`)
- Grid/list toggle
- Search by name, department, position
- Filter by department, status
- Employee cards: avatar, name, title, department, status badge

### 2. Employee Profile (`/dashboard/employees/[id]`)
Tabs:
- **Personal**: name, email, phone, address
- **Employment**: position, department, start date, salary, manager
- **Attendance**: monthly attendance calendar, hours summary
- **Leave**: leave history, pending requests
- **Documents**: document links list
- **Onboarding**: checklist of onboarding tasks

### 3. Add Employee (`/dashboard/employees/new`)
- Form: personal info + employment info
- Auto-generate employee ID
- Option to create linked user account

### 4. Attendance (`/dashboard/employees/attendance`)
- Monthly view: all employees × all days
- Clock in/out (manual entry for admin)
- Export to CSV

### 5. Leave Management (`/dashboard/employees/leaves`)
- Pending leave requests (approve/reject)
- Leave calendar
- Leave balance per employee

### 6. API Routes
- `GET/POST /api/employees`
- `GET/PATCH /api/employees/[id]`
- `GET/POST /api/employees/[id]/attendance`
- `GET/POST /api/employees/[id]/leaves`
- `PATCH /api/employees/[id]/leaves/[leaveId]` — approve/reject

## Completion Requirements
- [ ] Full job posting and management
- [ ] Application Kanban board
- [ ] Public careers page and apply form
- [ ] Employee directory with profiles
- [ ] Attendance tracking
- [ ] Leave request and approval workflow
- [ ] Onboarding checklist
