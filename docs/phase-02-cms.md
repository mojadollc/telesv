# Phase 02 – Corporate Website & CMS
# TELECENTRIX Development Prompt

## Context
Phase 02 of TELECENTRIX. Foundation (Phase 00) and Auth (Phase 01) are complete.
Public homepage shell exists at `src/app/home/page.tsx`. Enhance and extend it.
CMS dashboard stub exists at `src/app/(dashboard)/cms/page.tsx`.

## Phase 02 Tasks

### 1. Enhanced Public Homepage (`/home`)
Complete all sections:
- **Hero**: Full-screen, animated gradient, headline, CTA buttons, trust badges
- **Services**: Grid of service cards from DB (already seeded)
- **Stats**: Animated counters (200+ clients, 15+ countries, etc.)
- **About/Why Us**: Split layout with features list
- **Testimonials**: Client testimonial cards (static data)
- **Partners**: Logo strip (placeholder logos)
- **Contact Form**: Name, email, company, message → POST `/api/contact`
- **Footer**: Full footer with links, social icons, copyright

### 2. Public Sub-pages
- `/home/about` — About TELECENTRIX page
- `/home/services` — All services listing with categories
- `/home/services/[slug]` — Service detail page
- `/home/blog` — Blog listing (published posts from DB)
- `/home/blog/[slug]` — Blog post detail
- `/home/contact` — Dedicated contact page
- `/home/privacy` — Privacy policy (static)
- `/home/terms` — Terms of service (static)

### 3. Public Navbar Component (`src/components/layout/public-nav.tsx`)
- Logo + nav links + CTA button
- Mobile hamburger menu
- Sticky with backdrop blur
- Active link highlighting

### 4. CMS Dashboard (`/dashboard/cms`)
Overview cards: total pages, published posts, services, pending contacts

### 5. Pages Management (`/dashboard/cms/pages`)
- List all pages with status (published/draft)
- Create/edit page: title, slug, content (textarea for now), meta title/desc
- Publish/unpublish toggle
- Delete with confirmation

### 6. Blog Management (`/dashboard/cms/blog`)
- List posts with status, category, date
- Create/edit post: title, slug, excerpt, content, cover image URL, category, tags
- Publish/unpublish
- Delete

### 7. Services Management (`/dashboard/cms/services`)
- List services with active/inactive toggle
- Edit: name, description, features (comma-separated), category, sort order
- Reorder via sort order field

### 8. Contact Submissions (`/dashboard/cms/contacts`)
- Table of contact form submissions
- Mark as read/replied
- Delete

### 9. API Routes
- `GET/POST /api/cms/pages` — pages CRUD
- `GET/PATCH/DELETE /api/cms/pages/[id]`
- `GET/POST /api/cms/blog` — blog CRUD
- `GET/PATCH/DELETE /api/cms/blog/[id]`
- `GET/PATCH /api/cms/services` — services management
- `POST /api/contact` — public contact form submission
- `GET /api/cms/contacts` — list submissions (admin)

## Completion Requirements
- [ ] Full public homepage with all sections
- [ ] All public sub-pages render correctly
- [ ] Mobile-responsive navigation
- [ ] CMS admin can create/edit/publish pages
- [ ] CMS admin can manage blog posts
- [ ] CMS admin can manage services
- [ ] Contact form works and stores submissions
- [ ] SEO metadata on all public pages
