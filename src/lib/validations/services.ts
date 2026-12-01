import { z } from "zod";

export const serviceInquirySchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  contactPerson: z.string().min(2, "Contact person is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(7, "Phone number is required"),
  industry: z.string().min(1, "Industry is required"),
  serviceRequested: z.string().min(1, "Please specify the service"),
  teamSize: z.string().optional(),
  requirements: z.string().min(10, "Please describe your requirements"),
  preferredStart: z.string().optional(),
  notes: z.string().optional(),
  serviceId: z.string().optional(),
});

export type ServiceInquiryInput = z.infer<typeof serviceInquirySchema>;
