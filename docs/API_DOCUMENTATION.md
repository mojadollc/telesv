# TELECENTRIX – API Documentation

## Conventions

All API routes are under `/api/`. Every response follows this structure:

```json
// Success
{ "success": true, "data": { ... } }

// Paginated list
{ "success": true, "data": [...], "meta": { "total": 100, "page": 1, "pageSize": 20, "totalPages": 5 } }

// Error
{ "success": false, "error": "Error message", "details": { ... } }
```

## Authentication

All protected routes require a valid session cookie (set by NextAuth). Pass credentials via the login endpoint first.

```
POST /api/auth/signin
POST /api/auth/signout
POST /api/auth/register
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

## Users

```
GET    /api/users                  List users in organization
POST   /api/users                  Invite/create user
GET    /api/users/[id]             Get user
PATCH  /api/users/[id]             Update user
DELETE /api/users/[id]             Deactivate user
PATCH  /api/users/[id]/role        Change role
GET    /api/users/me               Current user profile
PATCH  /api/users/me               Update own profile
PATCH  /api/users/me/password      Change own password
```

## Clients (CRM)

```
GET    /api/clients                List clients (search, filter, paginate)
POST   /api/clients                Create client
GET    /api/clients/[id]           Get client with contacts, notes
PATCH  /api/clients/[id]           Update client
DELETE /api/clients/[id]           Delete client
PATCH  /api/clients/[id]/status    Update pipeline status

GET    /api/clients/[id]/contacts  List contacts
POST   /api/clients/[id]/contacts  Add contact
PATCH  /api/clients/[id]/contacts/[cid]  Update contact
DELETE /api/clients/[id]/contacts/[cid]  Delete contact

GET    /api/clients/[id]/notes     List notes
POST   /api/clients/[id]/notes     Add note
DELETE /api/clients/[id]/notes/[nid]  Delete note

GET    /api/clients/[id]/proposals List proposals
POST   /api/clients/[id]/proposals Create proposal
PATCH  /api/clients/[id]/proposals/[pid]  Update proposal
```

## Appointments

```
GET    /api/appointments           List appointments
POST   /api/appointments           Create appointment
GET    /api/appointments/[id]      Get appointment
PATCH  /api/appointments/[id]      Update appointment
DELETE /api/appointments/[id]      Cancel appointment
GET    /api/appointments/availability  Available slots (query: staffId, date)
```

## Events

```
GET    /api/events                 List events (public: published only)
POST   /api/events                 Create event (auth required)
GET    /api/events/[id]            Get event
PATCH  /api/events/[id]            Update event
DELETE /api/events/[id]            Delete event
POST   /api/events/[id]/register   Register for event (public)
GET    /api/events/[id]/attendees  List attendees (auth required)
POST   /api/events/[id]/checkin    Check in attendee by ticketCode
```

## Solar

```
GET    /api/solar/leads            List solar leads
POST   /api/solar/leads            Create lead (also public via /api/solar/quote)
GET    /api/solar/leads/[id]       Get lead
PATCH  /api/solar/leads/[id]       Update lead
PATCH  /api/solar/leads/[id]/status  Update pipeline status
PATCH  /api/solar/leads/[id]/assign  Assign to agent

GET    /api/solar/projects         List projects
POST   /api/solar/projects         Create project from lead
PATCH  /api/solar/projects/[id]    Update project milestone
```

## Jobs & Recruitment

```
GET    /api/jobs                   List jobs (public: published only)
POST   /api/jobs                   Create job (auth required)
GET    /api/jobs/[id]              Get job
PATCH  /api/jobs/[id]              Update job
DELETE /api/jobs/[id]              Delete job
POST   /api/jobs/[id]/apply        Submit application (public)
GET    /api/jobs/[id]/applications List applications (auth required)
PATCH  /api/jobs/[id]/applications/[aid]  Update application status
```

## Employees

```
GET    /api/employees              List employees
POST   /api/employees              Create employee
GET    /api/employees/[id]         Get employee
PATCH  /api/employees/[id]         Update employee

GET    /api/employees/[id]/attendance  Attendance records
POST   /api/employees/[id]/attendance  Log attendance
PATCH  /api/employees/[id]/attendance/[aid]  Update record

GET    /api/employees/[id]/leaves  Leave requests
POST   /api/employees/[id]/leaves  Submit leave request
PATCH  /api/employees/[id]/leaves/[lid]  Approve/reject leave
```

## Campaigns

```
GET    /api/campaigns              List campaigns
POST   /api/campaigns              Create campaign
GET    /api/campaigns/[id]         Get campaign
PATCH  /api/campaigns/[id]         Update campaign
DELETE /api/campaigns/[id]         Delete campaign
PATCH  /api/campaigns/[id]/status  Change status (activate, pause, complete)
GET    /api/campaigns/[id]/agents  List assigned agents
POST   /api/campaigns/[id]/agents  Assign agent
DELETE /api/campaigns/[id]/agents/[uid]  Remove agent
GET    /api/campaigns/[id]/metrics Campaign performance metrics
```

## Analytics

```
GET    /api/analytics/overview     Executive KPI summary
GET    /api/analytics/crm          CRM pipeline data
GET    /api/analytics/campaigns    BPO operations data
GET    /api/analytics/solar        Solar pipeline data
GET    /api/analytics/workforce    HR/workforce data

Query params: from=YYYY-MM-DD&to=YYYY-MM-DD
```

## CMS

```
GET    /api/cms/pages              List pages
POST   /api/cms/pages              Create page
PATCH  /api/cms/pages/[id]         Update page
DELETE /api/cms/pages/[id]         Delete page

GET    /api/cms/blog               List posts
POST   /api/cms/blog               Create post
PATCH  /api/cms/blog/[id]          Update post
DELETE /api/cms/blog/[id]          Delete post

GET    /api/cms/services           List services
PATCH  /api/cms/services/[id]      Update service

GET    /api/cms/contacts           List contact submissions
PATCH  /api/cms/contacts/[id]      Mark read/replied
POST   /api/contact                Public contact form (no auth)
```

## Notifications

```
GET    /api/notifications          User's notifications
PATCH  /api/notifications/[id]/read  Mark as read
POST   /api/notifications/read-all   Mark all as read
POST   /api/notifications/subscribe  Subscribe to push notifications
DELETE /api/notifications/subscribe  Unsubscribe
```

## AI Assistant

```
POST   /api/ai/chat                Chat completion (streaming)
POST   /api/ai/suggest             Smart suggestions (email, script, score)
GET    /api/ai/search              Natural language search
```
