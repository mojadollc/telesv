# Phase 10 – BPO Operations
# Phase 11 – Reports & Analytics
# TELECENTRIX Development Prompts

---

# Phase 10 – BPO Operations

## Tasks

### 1. Campaigns Dashboard (`/dashboard/campaigns`)
Stats: active campaigns, total agents, calls today, avg handle time
Campaign list with status badges and quick actions

### 2. Campaign Creation Wizard (`/dashboard/campaigns/new`)
Step 1: Basic info (name, type, start/end dates)
Step 2: Target metrics (target calls, dialer type)
Step 3: Script (rich textarea)
Step 4: Agent assignment
Step 5: Review + launch

### 3. Campaign Detail (`/dashboard/campaigns/[id]`)
Tabs:
- **Overview**: live metrics (calls, contacts, conversions)
- **Agents**: assigned agents, performance per agent
- **Script**: view/edit campaign script
- **Logs**: call log entries
- **Settings**: edit campaign config

### 4. Agent Management (`/dashboard/campaigns/[id]/agents`)
- Assign/remove agents from campaign
- Agent performance: calls handled, avg handle time, CSAT score
- Status: online/offline/break

### 5. Script Builder (`/dashboard/campaigns/[id]/scripts`)
- Rich text script editor
- Variable placeholders: {firstName}, {company}, {agentName}
- Preview mode

### 6. API Routes
- `GET/POST /api/campaigns`
- `GET/PATCH/DELETE /api/campaigns/[id]`
- `GET/POST /api/campaigns/[id]/agents`
- `GET /api/campaigns/[id]/metrics`
- `PATCH /api/campaigns/[id]/status`

---

# Phase 11 – Reports & Analytics

## Tasks

### 1. Analytics Hub (`/dashboard/analytics`)
Executive overview: revenue trend, client growth, campaign performance, workforce summary
Date range picker (last 7d, 30d, 90d, custom)

### 2. CRM Analytics (`/dashboard/analytics/crm`)
- Pipeline funnel chart (Recharts FunnelChart)
- Client acquisition by month (BarChart)
- Status distribution (PieChart)
- Top clients by contract value

### 3. BPO Analytics (`/dashboard/analytics/campaigns`)
- Calls per day (LineChart)
- Campaign comparison (BarChart)
- Agent performance table
- Conversion rate trend

### 4. Solar Analytics (`/dashboard/analytics/solar`)
- Lead pipeline funnel
- Leads by source (PieChart)
- Monthly lead volume (BarChart)
- Conversion rate by agent

### 5. Workforce Analytics (`/dashboard/analytics/workforce`)
- Headcount by department (BarChart)
- Attendance rate trend (LineChart)
- Leave utilization
- New hires vs departures

### 6. Export
- Export any table to CSV
- Print-friendly report view
- Date range on all charts

### 7. API Routes
- `GET /api/analytics/crm?from=&to=`
- `GET /api/analytics/campaigns?from=&to=`
- `GET /api/analytics/solar?from=&to=`
- `GET /api/analytics/workforce?from=&to=`
- `GET /api/analytics/overview`

## Completion Requirements
- [ ] Campaign creation wizard (multi-step)
- [ ] Campaign detail with all tabs
- [ ] Agent assignment and performance
- [ ] Script builder
- [ ] Analytics hub with date range
- [ ] All 4 module analytics pages
- [ ] Charts render correctly with Recharts
- [ ] CSV export works
