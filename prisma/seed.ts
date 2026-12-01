import { PrismaClient, UserRole, Plan, PricingType, InquiryStatus, PortalOrgType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding TELECENTRIX database...");

  // ── Organization ──
  const org = await prisma.organization.upsert({
    where: { slug: "telecentrix" },
    update: {},
    create: {
      name: "TELECENTRIX",
      slug: "telecentrix",
      domain: "telecntrx.payroo.xyz",
      plan: Plan.ENTERPRISE,
      email: "admin@telecntrx.payroo.xyz",
      phone: "+1 (800) TELECNTX",
      settings: { timezone: "UTC", dateFormat: "MM/DD/YYYY", currency: "USD" },
    },
  });

  // ── Users ──
  const hashedPassword = await bcrypt.hash("Admin@2024!", 12);

  await prisma.user.upsert({
    where: { email: "admin@telecntrx.payroo.xyz" },
    update: {},
    create: {
      organizationId: org.id,
      email: "admin@telecntrx.payroo.xyz",
      name: "Super Admin",
      password: hashedPassword,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
      title: "Platform Administrator",
    },
  });

  const demoUsers = [
    { email: "bdm@telecntrx.payroo.xyz", name: "Alex Rivera", role: UserRole.BDM, title: "Business Development Manager" },
    { email: "sales@telecntrx.payroo.xyz", name: "Jordan Lee", role: UserRole.SALES_REP, title: "Sales Representative" },
    { email: "hr@telecntrx.payroo.xyz", name: "Morgan Chen", role: UserRole.HR_MANAGER, title: "HR Manager" },
    { email: "ops@telecntrx.payroo.xyz", name: "Sam Torres", role: UserRole.OPS_MANAGER, title: "Operations Manager" },
    { email: "recruiter@telecntrx.payroo.xyz", name: "Casey Kim", role: UserRole.RECRUITER, title: "Recruiter" },
  ];

  for (const u of demoUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { organizationId: org.id, email: u.email, name: u.name, password: hashedPassword, role: u.role, title: u.title, emailVerified: new Date() },
    });
  }

  // ── Service Categories ──
  const categoryData = [
    { name: "Customer Support Services", slug: "customer-support-services", icon: "headphones", description: "Comprehensive inbound and outbound customer support across all channels.", sortOrder: 1 },
    { name: "Sales & Telemarketing", slug: "sales-telemarketing", icon: "phone", description: "Drive revenue with expert outbound sales, lead generation and campaign management.", sortOrder: 2 },
    { name: "Appointment Setting", slug: "appointment-setting", icon: "calendar", description: "Qualified appointment scheduling and lead management for your sales team.", sortOrder: 3 },
    { name: "Virtual Assistance", slug: "virtual-assistance", icon: "monitor", description: "Professional remote administrative and operational support.", sortOrder: 4 },
    { name: "Back-Office Operations", slug: "back-office-operations", icon: "database", description: "Efficient data processing, order management and documentation services.", sortOrder: 5 },
    { name: "Digital Business Support", slug: "digital-business-support", icon: "globe", description: "Online presence management, social media and digital campaign support.", sortOrder: 6 },
  ];

  for (const cat of categoryData) {
    await prisma.serviceCategory.upsert({ where: { slug: cat.slug }, update: cat, create: cat });
  }

  const cats = await prisma.serviceCategory.findMany();
  const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  // ── Services ──
  const serviceData = [
    // Customer Support
    {
      categoryId: catMap["customer-support-services"], name: "Inbound Support", slug: "inbound-support",
      description: "Handle all incoming customer calls, queries and complaints with trained agents delivering consistent, brand-aligned experiences.",
      features: ["24/7 availability", "Multi-channel handling", "CRM integration", "Call recording & QA", "Escalation management"],
      benefits: ["Reduce customer churn", "Improve CSAT scores", "Lower cost-per-contact", "Scale instantly"],
      targetIndustries: ["Retail", "E-commerce", "Telecommunications", "Financial Services", "Healthcare"],
      deliverables: ["Dedicated agent team", "Monthly performance reports", "QA scorecards", "SLA dashboard"],
      pricingType: PricingType.CONTACT, faqs: [{q:"What hours do agents operate?",a:"We offer 24/7, 16/5 or business-hours coverage depending on your package."},{q:"Can agents use our CRM?",a:"Yes, our agents are trained on all major CRM platforms."}], sortOrder: 1,
    },
    {
      categoryId: catMap["customer-support-services"], name: "Outbound Support", slug: "outbound-support",
      description: "Proactive outbound customer engagement including follow-ups, satisfaction surveys and retention calls.",
      features: ["Proactive outreach", "Survey management", "Retention campaigns", "Win-back programs", "Feedback collection"],
      benefits: ["Increase retention rates", "Gather actionable insights", "Strengthen customer relationships"],
      targetIndustries: ["Insurance", "Utilities", "SaaS", "Banking", "Retail"],
      deliverables: ["Call scripts", "Survey reports", "Retention metrics", "Weekly summaries"],
      pricingType: PricingType.CONTACT, faqs: [{q:"How are outbound lists managed?",a:"We work with your existing data or help you build compliant contact lists."}], sortOrder: 2,
    },
    {
      categoryId: catMap["customer-support-services"], name: "Live Chat Support", slug: "live-chat-support",
      description: "Real-time website and app chat support that converts visitors and resolves issues instantly.",
      features: ["Real-time chat handling", "Chatbot integration", "Co-browsing", "Multilingual support", "Chat analytics"],
      benefits: ["Increase conversions", "Reduce email volume", "Instant resolution"],
      targetIndustries: ["E-commerce", "SaaS", "Travel", "Financial Services"],
      deliverables: ["Chat agent team", "Response time reports", "CSAT scores", "Escalation logs"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Which chat platforms do you support?",a:"Intercom, Zendesk, Freshchat, LiveChat and custom integrations."}], sortOrder: 3,
    },
    {
      categoryId: catMap["customer-support-services"], name: "Email Support", slug: "email-support",
      description: "Managed email support with guaranteed response times and consistent brand voice.",
      features: ["Ticket management", "Template library", "SLA compliance", "Escalation workflows", "Reporting"],
      benefits: ["Consistent brand voice", "Faster response times", "Reduced backlog"],
      targetIndustries: ["E-commerce", "Healthcare", "Legal", "Education"],
      deliverables: ["Dedicated email team", "SLA reports", "Ticket resolution metrics"],
      pricingType: PricingType.CONTACT, faqs: [{q:"What is the average response time?",a:"We target under 4 hours for standard tickets and under 1 hour for priority."}], sortOrder: 4,
    },
    {
      categoryId: catMap["customer-support-services"], name: "Technical Support", slug: "technical-support",
      description: "Tier 1–3 technical helpdesk services for software, hardware and IT infrastructure.",
      features: ["L1/L2/L3 triage", "Remote troubleshooting", "Ticket management", "Knowledge base management", "SLA reporting"],
      benefits: ["Reduce IT costs", "Faster resolution times", "24/7 coverage"],
      targetIndustries: ["Technology", "Telecommunications", "Manufacturing", "Healthcare IT"],
      deliverables: ["Helpdesk team", "Incident reports", "Knowledge base", "Monthly SLA review"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Do agents need product training?",a:"Yes, we include a structured onboarding and knowledge transfer period."}], sortOrder: 5,
    },
    // Sales & Telemarketing
    {
      categoryId: catMap["sales-telemarketing"], name: "Outbound Sales", slug: "outbound-sales",
      description: "High-performance outbound sales teams that prospect, pitch and close deals on your behalf.",
      features: ["Prospect calling", "Sales scripting", "Objection handling", "CRM updates", "Pipeline reporting"],
      benefits: ["Accelerate revenue", "Expand market reach", "Reduce cost of sale"],
      targetIndustries: ["Financial Services", "Insurance", "SaaS", "Real Estate", "Telecommunications"],
      deliverables: ["Dedicated sales team", "Daily call reports", "Pipeline dashboard", "Conversion metrics"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Are agents commission-based?",a:"We offer both fixed-cost and performance-based models."}], sortOrder: 6,
    },
    {
      categoryId: catMap["sales-telemarketing"], name: "Lead Generation", slug: "lead-generation",
      description: "Targeted outbound campaigns to identify, qualify and deliver sales-ready leads to your team.",
      features: ["Prospect research", "Cold outreach", "Lead scoring", "CRM delivery", "Campaign analytics"],
      benefits: ["Fill your pipeline", "Reduce prospecting time", "Improve lead quality"],
      targetIndustries: ["B2B Technology", "Professional Services", "Real Estate", "Finance"],
      deliverables: ["Qualified lead list", "Lead scoring report", "Weekly pipeline update"],
      pricingType: PricingType.CONTACT, faqs: [{q:"How do you define a qualified lead?",a:"We work with you to define BANT or custom qualification criteria."}], sortOrder: 7,
    },
    {
      categoryId: catMap["sales-telemarketing"], name: "Upselling & Cross-selling", slug: "upselling-cross-selling",
      description: "Increase average order value and customer lifetime value through strategic upsell and cross-sell campaigns.",
      features: ["Customer segmentation", "Offer scripting", "Inbound upsell", "Post-purchase outreach", "Revenue tracking"],
      benefits: ["Increase revenue per customer", "Improve product adoption", "Strengthen loyalty"],
      targetIndustries: ["E-commerce", "Telecommunications", "Banking", "Insurance"],
      deliverables: ["Campaign scripts", "Revenue uplift reports", "Conversion tracking"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Can this be integrated with our existing support team?",a:"Yes, we can embed upsell workflows into existing support interactions."}], sortOrder: 8,
    },
    {
      categoryId: catMap["sales-telemarketing"], name: "Sales Campaign Management", slug: "sales-campaign-management",
      description: "End-to-end management of outbound sales campaigns from strategy to execution and reporting.",
      features: ["Campaign strategy", "Agent recruitment", "Script development", "Dialer management", "Real-time dashboards"],
      benefits: ["Faster campaign launch", "Consistent execution", "Full visibility"],
      targetIndustries: ["Retail", "Financial Services", "Utilities", "Healthcare"],
      deliverables: ["Campaign playbook", "Daily performance reports", "End-of-campaign analysis"],
      pricingType: PricingType.CONTACT, faqs: [{q:"How quickly can a campaign launch?",a:"Typically 2–4 weeks from contract to go-live."}], sortOrder: 9,
    },
    // Appointment Setting
    {
      categoryId: catMap["appointment-setting"], name: "Appointment Scheduling", slug: "appointment-scheduling",
      description: "Professional appointment setting that fills your sales team's calendar with qualified meetings.",
      features: ["Calendar integration", "Prospect qualification", "Confirmation calls", "CRM sync", "No-show follow-up"],
      benefits: ["More meetings, less admin", "Higher show rates", "Qualified prospects only"],
      targetIndustries: ["B2B Sales", "Healthcare", "Financial Advisory", "Real Estate"],
      deliverables: ["Booked appointments", "Show rate reports", "Prospect notes"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Which calendar tools do you integrate with?",a:"Google Calendar, Outlook, Calendly, HubSpot and more."}], sortOrder: 10,
    },
    {
      categoryId: catMap["appointment-setting"], name: "Lead Qualification", slug: "lead-qualification",
      description: "Systematic qualification of inbound and outbound leads before they reach your sales team.",
      features: ["BANT qualification", "Discovery calls", "Needs assessment", "CRM data entry", "Handoff documentation"],
      benefits: ["Higher close rates", "Shorter sales cycles", "Better use of sales time"],
      targetIndustries: ["Technology", "Professional Services", "Finance", "Healthcare"],
      deliverables: ["Qualified lead profiles", "Qualification scorecards", "Weekly pipeline report"],
      pricingType: PricingType.CONTACT, faqs: [{q:"What qualification framework do you use?",a:"We default to BANT but can adapt to MEDDIC, CHAMP or your custom framework."}], sortOrder: 11,
    },
    {
      categoryId: catMap["appointment-setting"], name: "Meeting Confirmation & Follow-up", slug: "meeting-confirmation-followup",
      description: "Reduce no-shows and keep prospects engaged with timely confirmation and follow-up calls.",
      features: ["Confirmation calls", "SMS reminders", "Reschedule management", "Post-meeting follow-up", "Feedback collection"],
      benefits: ["Reduce no-shows by up to 40%", "Maintain prospect engagement", "Improve pipeline accuracy"],
      targetIndustries: ["All industries"],
      deliverables: ["Confirmation logs", "No-show reports", "Reschedule tracking"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Can you handle rescheduling?",a:"Yes, our team manages the full reschedule workflow and updates your calendar."}], sortOrder: 12,
    },
    // Virtual Assistance
    {
      categoryId: catMap["virtual-assistance"], name: "Administrative Support", slug: "administrative-support",
      description: "Dedicated virtual assistants handling day-to-day administrative tasks so you can focus on growth.",
      features: ["Email management", "Calendar management", "Travel booking", "Document preparation", "Meeting coordination"],
      benefits: ["Reclaim executive time", "Reduce overhead", "Consistent task execution"],
      targetIndustries: ["Professional Services", "Startups", "Real Estate", "Healthcare"],
      deliverables: ["Dedicated VA", "Task completion reports", "Weekly summaries"],
      pricingType: PricingType.STARTING, faqs: [{q:"What hours are VAs available?",a:"We offer flexible hours including your local business hours or extended coverage."}], sortOrder: 13,
    },
    {
      categoryId: catMap["virtual-assistance"], name: "Data Entry", slug: "data-entry",
      description: "Accurate, high-volume data entry services with quality control and turnaround guarantees.",
      features: ["High-volume processing", "Dual-entry verification", "Format standardisation", "Database updates", "Error reporting"],
      benefits: ["99%+ accuracy rates", "Fast turnaround", "Scalable capacity"],
      targetIndustries: ["Healthcare", "Legal", "Finance", "Logistics", "Retail"],
      deliverables: ["Completed datasets", "Accuracy reports", "Processing logs"],
      pricingType: PricingType.CONTACT, faqs: [{q:"What file formats do you accept?",a:"Excel, CSV, PDF, scanned documents and most database formats."}], sortOrder: 14,
    },
    {
      categoryId: catMap["virtual-assistance"], name: "Research Services", slug: "research-services",
      description: "Comprehensive business research including market analysis, competitor intelligence and prospect research.",
      features: ["Market research", "Competitor analysis", "Prospect profiling", "Industry reports", "Data compilation"],
      benefits: ["Informed decision-making", "Competitive advantage", "Save research time"],
      targetIndustries: ["Consulting", "Finance", "Technology", "Marketing"],
      deliverables: ["Research reports", "Data spreadsheets", "Executive summaries"],
      pricingType: PricingType.CONTACT, faqs: [{q:"How do you ensure data accuracy?",a:"We use multiple verified sources and include citations in all deliverables."}], sortOrder: 15,
    },
    {
      categoryId: catMap["virtual-assistance"], name: "Email & Database Management", slug: "email-database-management",
      description: "Organised inbox management and database maintenance to keep your communications and data clean.",
      features: ["Inbox organisation", "Response drafting", "Contact list management", "Database cleaning", "Deduplication"],
      benefits: ["Zero inbox overwhelm", "Clean CRM data", "Faster response times"],
      targetIndustries: ["All industries"],
      deliverables: ["Organised inbox", "Clean database", "Weekly activity report"],
      pricingType: PricingType.STARTING, faqs: [{q:"Do you handle confidential emails?",a:"Yes, all VAs sign NDAs and follow strict data handling protocols."}], sortOrder: 16,
    },
    // Back-Office Operations
    {
      categoryId: catMap["back-office-operations"], name: "Data Processing", slug: "data-processing",
      description: "End-to-end data processing services including collection, transformation, validation and reporting.",
      features: ["Data collection", "Transformation & normalisation", "Validation & QA", "Reporting", "Automation"],
      benefits: ["Faster data cycles", "Improved data quality", "Reduced manual effort"],
      targetIndustries: ["Finance", "Healthcare", "Logistics", "Retail", "Government"],
      deliverables: ["Processed datasets", "QA reports", "Processing dashboards"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Can you handle large data volumes?",a:"Yes, we scale processing capacity to match your volume requirements."}], sortOrder: 17,
    },
    {
      categoryId: catMap["back-office-operations"], name: "Order Processing", slug: "order-processing",
      description: "Accurate and timely order management from receipt through fulfilment and customer notification.",
      features: ["Order entry", "Inventory checks", "Fulfilment coordination", "Customer notifications", "Returns processing"],
      benefits: ["Faster order cycles", "Fewer errors", "Improved customer experience"],
      targetIndustries: ["E-commerce", "Retail", "Manufacturing", "Wholesale"],
      deliverables: ["Order accuracy reports", "Processing time metrics", "Exception logs"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Which e-commerce platforms do you integrate with?",a:"Shopify, WooCommerce, Magento, Amazon and custom platforms."}], sortOrder: 18,
    },
    {
      categoryId: catMap["back-office-operations"], name: "Documentation & Data Verification", slug: "documentation-data-verification",
      description: "Professional document management and data verification services ensuring accuracy and compliance.",
      features: ["Document indexing", "Data verification", "Compliance checks", "Digital archiving", "Audit trails"],
      benefits: ["Regulatory compliance", "Reduced errors", "Faster audits"],
      targetIndustries: ["Legal", "Finance", "Healthcare", "Insurance", "Government"],
      deliverables: ["Verified document sets", "Compliance reports", "Audit-ready archives"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Do you handle sensitive documents?",a:"Yes, with full NDA coverage and ISO-aligned data handling procedures."}], sortOrder: 19,
    },
    // Digital Business Support
    {
      categoryId: catMap["digital-business-support"], name: "Social Media Management", slug: "social-media-management",
      description: "Consistent social media presence management including content scheduling, engagement and reporting.",
      features: ["Content scheduling", "Community management", "Engagement monitoring", "Hashtag strategy", "Monthly analytics"],
      benefits: ["Consistent brand presence", "Increased engagement", "Time savings"],
      targetIndustries: ["Retail", "Hospitality", "Professional Services", "Healthcare", "Real Estate"],
      deliverables: ["Content calendar", "Monthly performance report", "Engagement metrics"],
      pricingType: PricingType.STARTING, faqs: [{q:"Which platforms do you manage?",a:"Facebook, Instagram, LinkedIn, Twitter/X, TikTok and Google Business."}], sortOrder: 20,
    },
    {
      categoryId: catMap["digital-business-support"], name: "Online Lead Generation", slug: "online-lead-generation",
      description: "Digital lead generation through paid campaigns, SEO support and online outreach strategies.",
      features: ["Paid ad support", "Landing page optimisation", "Lead capture forms", "Email sequences", "Lead nurturing"],
      benefits: ["Consistent lead flow", "Lower cost per lead", "Measurable ROI"],
      targetIndustries: ["Real Estate", "Finance", "Healthcare", "Education", "B2B Services"],
      deliverables: ["Lead reports", "Campaign performance data", "Cost-per-lead analysis"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Do you manage ad spend?",a:"We manage the strategy and execution; ad spend is billed separately."}], sortOrder: 21,
    },
    {
      categoryId: catMap["digital-business-support"], name: "Campaign Support", slug: "campaign-support",
      description: "Operational support for digital marketing campaigns including coordination, reporting and follow-up.",
      features: ["Campaign coordination", "Asset management", "Performance tracking", "A/B test support", "Reporting"],
      benefits: ["Faster campaign execution", "Better campaign visibility", "Reduced internal workload"],
      targetIndustries: ["Marketing Agencies", "E-commerce", "SaaS", "Retail"],
      deliverables: ["Campaign reports", "Asset library", "Performance dashboards"],
      pricingType: PricingType.CONTACT, faqs: [{q:"Can you work with our existing marketing team?",a:"Yes, we integrate as an extension of your team."}], sortOrder: 22,
    },
    {
      categoryId: catMap["digital-business-support"], name: "Content Assistance", slug: "content-assistance",
      description: "Content support services including research, drafting, editing and publishing assistance.",
      features: ["Blog drafting", "Copy editing", "Content research", "SEO formatting", "Publishing support"],
      benefits: ["Consistent content output", "Improved SEO", "Reduced content bottlenecks"],
      targetIndustries: ["Marketing", "E-commerce", "Professional Services", "Education"],
      deliverables: ["Content drafts", "Edited articles", "Content calendar support"],
      pricingType: PricingType.STARTING, faqs: [{q:"Do you provide original content?",a:"Yes, all content is original and passes plagiarism checks."}], sortOrder: 23,
    },
  ];

  for (const svc of serviceData) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: svc,
      create: svc,
    });
  }

  // ── Service Packages (for first service in each category) ──
  const packageData = [
    { serviceSlug: "inbound-support", packages: [
      { name: "Starter", description: "Up to 5 agents, business hours", features: ["5 dedicated agents", "Business hours coverage", "Monthly reporting", "Basic QA"], pricingType: PricingType.CONTACT, popular: false, sortOrder: 1 },
      { name: "Growth", description: "Up to 15 agents, extended hours", features: ["15 dedicated agents", "16/5 coverage", "Weekly reporting", "Full QA program", "Dedicated team lead"], pricingType: PricingType.CONTACT, popular: true, sortOrder: 2 },
      { name: "Enterprise", description: "Unlimited agents, 24/7 coverage", features: ["Unlimited agents", "24/7 coverage", "Real-time dashboards", "Dedicated account manager", "Custom SLAs"], pricingType: PricingType.CONTACT, popular: false, sortOrder: 3 },
    ]},
    { serviceSlug: "outbound-sales", packages: [
      { name: "Launch", description: "Small team, single campaign", features: ["5 sales agents", "Single campaign", "Basic CRM integration", "Weekly reports"], pricingType: PricingType.CONTACT, popular: false, sortOrder: 1 },
      { name: "Scale", description: "Multi-agent, multi-campaign", features: ["15 sales agents", "Multiple campaigns", "Full CRM integration", "Daily reports", "Sales coaching"], pricingType: PricingType.CONTACT, popular: true, sortOrder: 2 },
      { name: "Enterprise", description: "Full sales floor solution", features: ["Unlimited agents", "Unlimited campaigns", "Custom integrations", "Real-time dashboards", "Dedicated manager"], pricingType: PricingType.CONTACT, popular: false, sortOrder: 3 },
    ]},
    { serviceSlug: "administrative-support", packages: [
      { name: "Part-Time VA", description: "20 hours per week", features: ["20 hrs/week", "Email & calendar management", "Task tracking", "Weekly summary"], pricingType: PricingType.STARTING, popular: false, sortOrder: 1 },
      { name: "Full-Time VA", description: "40 hours per week", features: ["40 hrs/week", "Full admin support", "Priority response", "Daily handover notes"], pricingType: PricingType.STARTING, popular: true, sortOrder: 2 },
      { name: "VA Team", description: "Dedicated team of VAs", features: ["Multiple VAs", "Specialised skills", "Team lead included", "Custom workflows"], pricingType: PricingType.CONTACT, popular: false, sortOrder: 3 },
    ]},
  ];

  for (const pd of packageData) {
    const svc = await prisma.service.findUnique({ where: { slug: pd.serviceSlug } });
    if (!svc) continue;
    for (const pkg of pd.packages) {
      const existing = await prisma.servicePackage.findFirst({ where: { serviceId: svc.id, name: pkg.name } });
      if (!existing) await prisma.servicePackage.create({ data: { ...pkg, serviceId: svc.id } });
    }
  }

  // ── Testimonials ──
  const testimonials = [
    { name: "Sarah Mitchell", title: "VP Operations", company: "TechCorp Global", content: "TELECENTRIX transformed our customer support operations. Response times dropped by 60% and customer satisfaction scores hit an all-time high.", rating: 5, sortOrder: 1 },
    { name: "James Okonkwo", title: "CEO", company: "SolarFirst Energy", content: "The solar partner portal is exceptional. We manage 200+ installations through the platform with complete visibility at every stage.", rating: 5, sortOrder: 2 },
    { name: "Maria Santos", title: "HR Director", company: "Pacific Retail Group", content: "8Star Talent placed 50 agents for us in under 3 weeks. The quality of candidates and the onboarding support was outstanding.", rating: 5, sortOrder: 3 },
    { name: "David Chen", title: "COO", company: "FinServ International", content: "The BPO campaign management tools are best-in-class. Real-time dashboards and automated reporting save our team hours every week.", rating: 5, sortOrder: 4 },
  ];

  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { name: t.name, company: t.company } });
    if (!existing) await prisma.testimonial.create({ data: t });
  }

  // ── Team Members ──
  const team = [
    { name: "Michael Torres", title: "Chief Executive Officer", department: "Executive", bio: "20+ years in BPO and enterprise technology. Former VP at a Fortune 500 outsourcing firm.", sortOrder: 1 },
    { name: "Jennifer Walsh", title: "Chief Operations Officer", department: "Operations", bio: "Expert in BPO operations management with a track record of scaling teams across 10+ countries.", sortOrder: 2 },
    { name: "Robert Kim", title: "Chief Technology Officer", department: "Technology", bio: "Full-stack technology leader specializing in enterprise SaaS platforms and AI integration.", sortOrder: 3 },
    { name: "Priya Sharma", title: "VP Business Development", department: "Sales", bio: "Drives strategic partnerships and enterprise client acquisition across APAC and North America.", sortOrder: 4 },
  ];

  for (const m of team) {
    const existing = await prisma.teamMember.findFirst({ where: { name: m.name } });
    if (!existing) await prisma.teamMember.create({ data: m });
  }

  // ── Partners ──
  const partners = [
    { name: "SolarTech Partners", category: "solar", description: "Leading solar panel manufacturer and installation partner.", featured: true, sortOrder: 1 },
    { name: "CloudForce Solutions", category: "technology", description: "Enterprise cloud infrastructure and managed services.", featured: true, sortOrder: 2 },
    { name: "TalentBridge Global", category: "recruitment", description: "Global talent sourcing and workforce solutions.", featured: false, sortOrder: 3 },
    { name: "PayStream Financial", category: "finance", description: "Payroll processing and financial services partner.", featured: false, sortOrder: 4 },
  ];

  for (const p of partners) {
    const existing = await prisma.partner.findFirst({ where: { name: p.name } });
    if (!existing) await prisma.partner.create({ data: p });
  }

  // ── Site Settings ──
  await prisma.siteSettings.upsert({
    where: { key: "social" },
    update: {},
    create: {
      key: "social",
      value: {
        linkedin: "https://linkedin.com/company/telecentrix",
        facebook: "https://facebook.com/telecentrix",
        twitter: "https://twitter.com/telecentrix",
      },
    },
  });

  await prisma.siteSettings.upsert({
    where: { key: "contact_info" },
    update: {},
    create: {
      key: "contact_info",
      value: {
        email: "admin@telecntrx.payroo.xyz",
        phone: "+1 (800) TELECNTX",
        address: "International BPO Platform",
      },
    },
  });

  console.log("✅ Database seeded successfully");
  console.log("─────────────────────────────────");
  console.log("📧 Super Admin: admin@telecntrx.payroo.xyz");
  console.log("🔑 Password:    Admin@2024!");
  console.log("─────────────────────────────────");
  demoUsers.forEach((u) => console.log(`  ${u.role}: ${u.email}`));

  // ── SOLAR Portal Organisation ──
  // SOLAR is a normal portal organisation — no fabricated data, just the org shell.
  const solarOrg = await prisma.organization.upsert({
    where: { slug: "solar" },
    update: {},
    create: {
      name: "SOLAR",
      slug: "solar",
      portalType: PortalOrgType.PARTNER,
      hostOrgId: org.id,
      plan: Plan.PROFESSIONAL,
      email: "portal@solar.example.com",
      active: true,
    },
  });

  // SOLAR portal admin user
  await prisma.user.upsert({
    where: { email: "admin@solar.example.com" },
    update: {},
    create: {
      organizationId: solarOrg.id,
      email: "admin@solar.example.com",
      name: "Solar Admin",
      password: hashedPassword,
      role: UserRole.PARTNER_ADMIN,
      emailVerified: new Date(),
      title: "Portal Administrator",
    },
  });

  // Add SOLAR admin as org member
  const solarAdmin = await prisma.user.findUnique({ where: { email: "admin@solar.example.com" } });
  if (solarAdmin) {
    await prisma.organizationMember.upsert({
      where: { organizationId_userId: { organizationId: solarOrg.id, userId: solarAdmin.id } },
      update: {},
      create: { organizationId: solarOrg.id, userId: solarAdmin.id, role: UserRole.PARTNER_ADMIN },
    });
  }

  console.log("─────────────────────────────────");
  console.log("🌞 SOLAR Portal: admin@solar.example.com");
  console.log("🔑 Password:     Admin@2024!");
  console.log("─────────────────────────────────");
}

main().catch(console.error).finally(() => prisma.$disconnect());
