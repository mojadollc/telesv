# Phase 12 – Notifications & Automation
# Phase 13 – PWA & Android TWA
# Phase 14 – AI Assistant
# TELECENTRIX Development Prompts

---

# Phase 12 – Notifications & Automation

## Tasks

### 1. In-App Notification Center
- Bell icon in topbar with unread count badge
- Dropdown panel: list of notifications (icon, message, time, read/unread)
- Mark all as read
- Click notification → navigate to relevant page
- Notification types: lead_new, appointment_reminder, application_received, campaign_alert, leave_request

### 2. Notification Model (add to Prisma schema)
```prisma
model Notification {
  id        String   @id @default(cuid())
  userId    String
  type      String
  title     String
  message   String
  link      String?
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  user      User     @relation(...)
}
```

### 3. Email Notifications (`src/lib/email/`)
Triggers:
- New appointment booked → email to staff + client
- New solar lead → email to assigned agent
- Leave request submitted → email to manager
- New job application → email to HR
- Event registration → confirmation email with QR ticket
- Password reset → reset link email

### 4. Push Notifications (PWA)
- Service worker push subscription
- `POST /api/notifications/subscribe` — save push subscription
- Send push on key events
- Notification preferences page

### 5. Workflow Triggers (`src/lib/automation.ts`)
- `onLeadCreated(lead)` → notify agent, send welcome email to lead
- `onAppointmentCreated(appt)` → send confirmation emails
- `onApplicationReceived(app)` → notify HR, send acknowledgment to applicant
- `onLeaveRequested(leave)` → notify manager

### 6. API Routes
- `GET /api/notifications` — user's notifications
- `PATCH /api/notifications/[id]/read`
- `POST /api/notifications/mark-all-read`
- `POST /api/notifications/subscribe` — push subscription

---

# Phase 13 – PWA & Android TWA

## Tasks

### 1. Enhanced Manifest (`public/manifest.json`)
Already created. Verify all icons, add screenshots, shortcuts.

### 2. Service Worker (`public/sw.js`)
- Cache strategy: network-first for API, cache-first for static
- Offline fallback page
- Background sync for form submissions
- Push notification handler

### 3. App Install Prompt (`src/components/shared/install-prompt.tsx`)
- Detect `beforeinstallprompt` event
- Show custom install banner (dismissible)
- Track install state in localStorage

### 4. Offline Page (`public/offline.html`)
- Branded offline page
- "You're offline" message with TELECENTRIX branding

### 5. App Icons
Generate and place in `public/icons/`:
- icon-72.png, icon-96.png, icon-128.png, icon-144.png
- icon-152.png, icon-192.png, icon-384.png, icon-512.png
- maskable versions

### 6. Android TWA (`twa/`)
- `twa/build.gradle` — TWA configuration
- `twa/assetlinks.json` — Digital asset links
- `twa/strings.xml` — App name and config
- Instructions for Bubblewrap CLI build

### 7. Next.js PWA Config
- Add `next-pwa` or manual service worker registration
- `src/app/layout.tsx` — register service worker on mount

---

# Phase 14 – AI Assistant

## Tasks

### 1. AI Chat Widget (`src/components/shared/ai-chat.tsx`)
- Floating button (bottom-right) on all dashboard pages
- Slide-up chat panel
- Message history (session-based)
- Typing indicator
- Markdown rendering for responses

### 2. AI Chat API (`/api/ai/chat`)
- POST with `{ messages: [], context: {} }`
- Integrate OpenAI GPT-4o or AWS Bedrock Claude
- System prompt includes: user role, tenant name, current page context
- Stream responses (Server-Sent Events)

### 3. Context-Aware Responses
Pass context to AI:
- Current user role and name
- Module they're in (CRM, Solar, Campaigns, etc.)
- Recent data summary (e.g., "You have 3 pending leads")

### 4. Smart Suggestions
- `/api/ai/suggest?type=email&context=leadId` — draft follow-up email
- `/api/ai/suggest?type=script&context=campaignId` — campaign script
- `/api/ai/suggest?type=score&context=leadId` — lead score reasoning

### 5. AI Dashboard Page (`/dashboard/ai`)
- Full-page chat interface
- Suggested prompts: "Summarize my pipeline", "Draft a follow-up for [client]"
- Recent conversations

### 6. Natural Language Search
- Search bar in topbar enhanced with AI
- "Find all solar leads from last week" → query builder
- `/api/ai/search` endpoint

## Completion Requirements
- [ ] In-app notifications work end-to-end
- [ ] Email notifications send on key triggers
- [ ] PWA installs on Android and iOS
- [ ] Service worker caches app shell
- [ ] Offline page shows when disconnected
- [ ] AI chat responds in context
- [ ] AI can draft emails and scripts
- [ ] Push notifications work on mobile
