import { z } from "zod";

export const leadSchema = z.object({
  firstName: z.string().min(1, "First name required"),
  lastName: z.string().min(1, "Last name required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  source: z.enum(["WEBSITE","SERVICES_MARKETPLACE","FACEBOOK","SOCIAL_MEDIA","REFERRAL","EVENTS","MANUAL","OTHER"]).default("MANUAL"),
  status: z.enum(["NEW_INQUIRY","CONTACTED","QUALIFIED","APPOINTMENT_SCHEDULED","MEETING_COMPLETED","PROPOSAL_SENT","NEGOTIATION","WON","LOST"]).default("NEW_INQUIRY"),
  priority: z.enum(["LOW","MEDIUM","HIGH","URGENT"]).default("MEDIUM"),
  requestedService: z.string().optional(),
  assignedToId: z.string().optional(),
  dealValue: z.number().optional(),
  expectedClose: z.string().optional(),
  followUpDate: z.string().optional(),
  lostReason: z.string().optional(),
});

export const leadNoteSchema = z.object({
  content: z.string().min(1, "Note content required"),
});

export const reminderSchema = z.object({
  title: z.string().min(1, "Title required"),
  dueAt: z.string().min(1, "Due date required"),
});

export const proposalSchema = z.object({
  title: z.string().min(1, "Title required"),
  value: z.number().optional(),
  description: z.string().optional(),
  status: z.enum(["DRAFT","SENT","ACCEPTED","REJECTED","EXPIRED"]).default("DRAFT"),
  validUntil: z.string().optional(),
  leadId: z.string().optional(),
  clientId: z.string().optional(),
});

export const quotationSchema = z.object({
  title: z.string().min(1, "Title required"),
  leadId: z.string().optional(),
  lineItems: z.array(z.object({
    description: z.string(),
    qty: z.number().default(1),
    unitPrice: z.number().default(0),
    total: z.number().default(0),
  })).default([]),
  tax: z.number().default(0),
  currency: z.string().default("USD"),
  status: z.enum(["DRAFT","SENT","ACCEPTED","REJECTED","EXPIRED"]).default("DRAFT"),
  validUntil: z.string().optional(),
  notes: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type ProposalInput = z.infer<typeof proposalSchema>;
export type QuotationInput = z.infer<typeof quotationSchema>;
