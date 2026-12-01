import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sun, CheckCircle2, Zap, Shield, TrendingUp, Users } from "lucide-react";
import { ContactForm } from "@/components/website/contact-form";

export const metadata: Metadata = {
  title: "Solar Energy Solutions",
  description: "Join the TELECENTRIX solar partner program. We manage leads, proposals, installations, and client portals end-to-end.",
};

export default function SolarPage() {
  return (
    <div>
      <section className="bg-brand-primary py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-4">
            <Sun className="w-6 h-6 text-amber-400" />
            <span className="text-amber-400 font-semibold text-sm uppercase tracking-widest">Solar Partner Program</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Power Your Future with<br />Solar Energy
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mb-8">
            TELECENTRIX manages the complete solar sales and installation lifecycle — from lead generation to client portal management — so you can focus on growing your business.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/contact">
              <Button size="xl" className="bg-amber-400 text-brand-primary hover:bg-amber-300 font-semibold">
                Become a Solar Partner <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-brand-primary">What We Offer Solar Partners</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Users, title: "Lead Management", desc: "Capture, qualify, and track solar leads through our integrated CRM pipeline." },
              { icon: Zap, title: "Automated Proposals", desc: "Generate professional solar proposals with system sizing and ROI calculations." },
              { icon: TrendingUp, title: "Installation Tracking", desc: "Monitor every project milestone from survey to final inspection." },
              { icon: Shield, title: "Client Portal", desc: "Give clients real-time visibility into their solar project and system performance." },
              { icon: Sun, title: "Partner Dashboard", desc: "Full analytics on leads, conversions, revenue, and team performance." },
              { icon: CheckCircle2, title: "Compliance Support", desc: "Permit management, utility interconnection, and regulatory compliance tools." },
            ].map((item) => (
              <div key={item.title} className="bg-brand-bg rounded-xl border border-border p-6">
                <item.icon className="w-8 h-8 text-brand-secondary mb-4" />
                <h3 className="font-semibold text-brand-primary mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold text-brand-primary mb-6">Get a Solar Quote</h2>
              <p className="text-muted-foreground mb-8">
                Interested in solar for your home or business? Fill out the form and one of our solar specialists will contact you within 24 hours.
              </p>
              <div className="space-y-3">
                {["Free site assessment", "Custom system design", "Financing options available", "Certified installation team"].map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-brand-secondary shrink-0" />
                    <span className="text-sm text-muted-foreground">{f}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-border p-8 shadow-sm">
              <ContactForm compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
