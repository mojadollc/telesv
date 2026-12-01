import type { Metadata } from "next";
import { ContactForm } from "@/components/website/contact-form";
import { Mail, Phone, Globe, MapPin, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with TELECENTRIX. We'd love to hear about your business needs and how we can help.",
};

export default function ContactPage() {
  return (
    <div>
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">Contact Us</p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Let's Talk Business</h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Whether you're looking to outsource operations, explore solar partnerships, or find top talent — we're here to help.
          </p>
        </div>
      </section>

      <section className="py-20 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-10">
            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-brand-primary mb-6">Get In Touch</h2>
                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-brand-primary">Email</p>
                      <a href="mailto:admin@telecntrx.payroo.xyz"
                        className="text-sm text-muted-foreground hover:text-brand-secondary transition-colors">
                        admin@telecntrx.payroo.xyz
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-brand-primary">Website</p>
                      <p className="text-sm text-muted-foreground">telecntrx.payroo.xyz</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-brand-secondary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-brand-secondary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-brand-primary">Business Hours</p>
                      <p className="text-sm text-muted-foreground">Mon – Fri: 8:00 AM – 6:00 PM</p>
                      <p className="text-sm text-muted-foreground">Support: 24/7</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-brand-primary rounded-xl p-6 text-white">
                <h3 className="font-semibold mb-3">Response Time</h3>
                <p className="text-white/70 text-sm">
                  We respond to all inquiries within <strong className="text-white">24 business hours</strong>. For urgent matters, please call us directly.
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-border p-8 shadow-sm">
              <h2 className="text-xl font-bold text-brand-primary mb-6">Send Us a Message</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
