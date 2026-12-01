import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star, Users, Globe, Award, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "8Star Talent",
  description: "TELECENTRIX 8Star Talent — connecting top BPO professionals with leading enterprises worldwide.",
};

export default function TalentPage() {
  return (
    <div>
      <section className="bg-brand-primary py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-secondary/30 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-6 h-6 text-brand-accent" />
            <span className="text-brand-accent font-semibold text-sm uppercase tracking-widest">8Star Talent</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            World-Class Talent.<br />Delivered at Scale.
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mb-8">
            8Star Talent is TELECENTRIX's dedicated recruitment division, connecting enterprises with pre-vetted BPO professionals, solar specialists, and technology experts.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/careers">
              <Button size="xl" variant="accent">Browse Open Roles <ArrowRight className="w-5 h-5" /></Button>
            </Link>
            <Link href="/contact">
              <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white">
                Hire Talent
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">For Employers</p>
              <h2 className="text-3xl font-bold text-brand-primary mb-4">Find the Right People, Fast</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our talent acquisition team handles everything from sourcing and screening to placement and onboarding. We deliver qualified candidates in days, not weeks.
              </p>
              <div className="space-y-3 mb-8">
                {["Pre-vetted candidate pool", "Role-specific assessments", "Background verification", "Onboarding support", "Replacement guarantee"].map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-brand-secondary shrink-0" />
                    <span className="text-sm text-muted-foreground">{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/contact">
                <Button>Request Talent <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Users, value: "5,000+", label: "Candidates Placed" },
                { icon: Globe, value: "15+", label: "Countries" },
                { icon: Award, value: "98%", label: "Client Satisfaction" },
                { icon: Star, value: "30 days", label: "Avg. Time to Hire" },
              ].map((s) => (
                <div key={s.label} className="bg-brand-bg rounded-xl border border-border p-6 text-center">
                  <s.icon className="w-8 h-8 text-brand-secondary mx-auto mb-3" />
                  <p className="text-2xl font-bold text-brand-primary">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">For Job Seekers</p>
            <h2 className="text-3xl font-bold text-brand-primary">Launch Your Career</h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              We work with top BPO companies and enterprises to bring you the best career opportunities.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 mb-10">
            {[
              { step: "01", title: "Apply Online", desc: "Browse open roles and submit your application in minutes." },
              { step: "02", title: "Get Assessed", desc: "Complete our skills assessment and interview process." },
              { step: "03", title: "Get Placed", desc: "We match you with the right employer and support your onboarding." },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-xl border border-border p-6 text-center">
                <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-sm">{s.step}</span>
                </div>
                <h3 className="font-semibold text-brand-primary mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link href="/careers">
              <Button size="lg">View Open Positions <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
