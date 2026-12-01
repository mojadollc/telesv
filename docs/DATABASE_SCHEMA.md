# TELECENTRIX – Database Schema

## Overview

Single PostgreSQL database. All business data is scoped to an `organizationId` for multi-tenancy. Prisma ORM manages all queries and migrations.

## Core Models

### Organization
Central tenant record. All business data belongs to an organization.
- `id`, `name`, `slug` (unique), `domain`, `logo`, `plan`, `active`, `settings`

### User
Platform users with role-based access.
- `id`, `organizationId`, `email` (unique), `name`, `password` (hashed)
- `role` (UserRole enum — 16 roles)
- `loginAttempts`, `lockedUntil` — account lockout
- `mfaEnabled`, `mfaSecret` — MFA support

### PasswordReset
Time-limited tokens for password recovery.
- `token` (unique), `expires`, `used`

## CMS Models

### Page
CMS-managed website pages.
- `slug` (unique), `title`, `content` (JSON blocks), `metaTitle`, `metaDesc`, `published`

### BlogPost
Blog articles.
- `slug`, `title`, `excerpt`, `content`, `coverImage`, `category`, `tags[]`, `published`

### ContactSubmission
Public contact form submissions.
- `name`, `email`, `company`, `message`, `read`, `replied`

## Service Models

### ServiceCategory
Groups services into categories (BPO, Solar, Talent, Technology).

### Service
Individual service offerings.
- `categoryId`, `name`, `slug`, `description`, `features[]`, `pricing` (JSON), `active`

### ServiceRequest
Inbound service inquiries from the public website.
- `serviceId`, `name`, `email`, `company`, `message`, `status`, `assignedTo`

## CRM Models

### Client
Business clients and prospects.
- `organizationId`, `companyName`, `industry`, `status` (ClientStatus enum)
- `assignedToId` — linked to User
- `contractValue`, `tags[]`

### Contact
Individual contacts within a client company.
- `clientId`, `firstName`, `lastName`, `email`, `phone`, `title`, `primary`

### Note
Free-text notes attached to clients.
- `content`, `authorId`, `clientId`

### Task
Actionable tasks with assignments.
- `title`, `priority` (Priority enum), `status` (TaskStatus enum)
- `assigneeId`, `creatorId`, `clientId`, `dueDate`

### Proposal
Sales proposals linked to clients.
- `clientId`, `title`, `value`, `status` (ProposalStatus enum), `validUntil`

## Scheduling Models

### Appointment
Meetings, calls and demos.
- `organizationId`, `clientId`, `staffId`
- `startTime`, `endTime`, `type` (AppointmentType enum), `status` (AppointmentStatus enum)
- `meetingUrl`, `reminderSent`

## Events Models

### Event
Public or private events.
- `organizationId`, `title`, `slug`, `startDate`, `endDate`
- `capacity`, `price`, `status` (EventStatus enum), `published`

### EventRegistration
Attendee registrations.
- `eventId`, `name`, `email`, `ticketCode` (unique), `checkedIn`, `checkedInAt`

## Solar Models

### SolarLead
Solar energy leads from intake form or CRM.
- `organizationId`, `agentId`, `status` (SolarLeadStatus enum — 8 stages)
- `propertyType`, `roofType`, `monthlyBill`, `systemSize`

### SolarProject
Post-sale project tracking.
- `leadId` (unique), `milestone` (ProjectMilestone enum — 6 stages), `status`

## Recruitment Models

### Job
Job postings.
- `organizationId`, `title`, `slug`, `type` (JobType enum), `status` (JobStatus enum)
- `requirements[]`, `benefits[]`, `salaryMin`, `salaryMax`, `published`

### JobApplication
Candidate applications.
- `jobId`, `firstName`, `lastName`, `email`, `resumeUrl`, `coverLetter`
- `status` (ApplicationStatus enum — 8 stages)

## Employee Models

### Employee
Employee records.
- `employeeId` (unique), `userId` (optional link to User), `status` (EmployeeStatus enum)
- `department`, `position`, `salary`, `managerId`, `onboarding` (JSON checklist)

### Attendance
Daily attendance records.
- `employeeId`, `date`, `checkIn`, `checkOut`, `hoursWorked`, `status`
- Unique constraint: `[employeeId, date]`

### Leave
Leave requests.
- `employeeId`, `type`, `startDate`, `endDate`, `days`, `status` (LeaveStatus enum)
- `approvedBy`, `approvedAt`

## Campaign Models

### Campaign
BPO campaign records.
- `organizationId`, `name`, `type` (CampaignType enum), `status` (CampaignStatus enum)
- `targetCalls`, `dialerType`, `script`, `metrics` (JSON)

### CampaignAgent
Agent assignments to campaigns.
- `campaignId`, `userId`, `role`, `active`
- Unique constraint: `[campaignId, userId]`

## Shared Models

### Document
File attachments.
- `organizationId`, `ownerId`, `clientId`, `name`, `type`, `url`, `private`

### Notification
In-app notifications.
- `organizationId`, `userId`, `type`, `title`, `message`, `link`, `read`

### PushSubscription
Web push subscriptions for PWA notifications.
- `userId`, `endpoint` (unique), `p256dh`, `auth`

### ActivityLog
Audit trail for all significant actions.
- `userId`, `action`, `entity`, `entityId`, `metadata` (JSON), `ip`, `userAgent`

## Key Indexes

- `User`: `[organizationId]`, `[email]`, `[role]`
- `Client`: `[organizationId]`, `[status]`
- `Appointment`: `[organizationId]`, `[startTime]`, `[staffId]`
- `SolarLead`: `[organizationId]`, `[status]`
- `Job`: `[organizationId]`, `[published]`
- `ActivityLog`: `[userId]`, `[entity, entityId]`, `[createdAt]`
- `Notification`: `[userId, read]`, `[createdAt]`
- `Attendance`: `[employeeId]`, `[date]`

## Migrations

```bash
# Development
npm run db:migrate

# Production
npm run db:migrate:deploy

# Reset (development only)
npm run db:reset
```
