import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { ArrowRight, Linkedin, Mail, Award, Target, Heart, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about TELECENTRIX — our mission, values, leadership team, and the story behind our global BPO platform.",
};

async function getAboutData() {
  const [team, settings] = await Promise.all([
    prisma.teamMember.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.siteSettings.findUnique({ where: { key: "about" } }),
  ]);
  return { team, settings: (settings?.value as any) ?? {} };
}

export default async function AboutPage() {
  const { team } = await getAboutData();

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-primary py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-brand-accent text-sm font-semibold uppercase tracking-widest mb-3">About TELECENTRIX</p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Connecting Businesses.<br />Empowering People.
            </h1>
            <p className="text-white/70 text-lg leading-relaxed">
              TELECENTRIX is a global BPO and business solutions company dedicated to helping enterprises scale through technology, talent, and operational excellence.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Our Mission</p>
              <h2 className="text-3xl font-bold text-brand-primary mb-4">Driving Business Growth Through Innovation</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We exist to bridge the gap between businesses and the talent, technology, and operational support they need to thrive in a competitive global market.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                From our BPO operations to our solar energy partnerships and talent recruitment platform, every service we offer is designed to create lasting value for our clients and partners.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Target, title: "Mission-Driven", desc: "Every decision aligned with client success." },
                { icon: Globe, title: "Global Reach", desc: "Operations across 15+ countries." },
                { icon: Award, title: "Excellence", desc: "ISO-compliant processes and SLA guarantees." },
                { icon: Heart, title: "People First", desc: "Investing in our team and communities." },
              ].map((v) => (
                <div key={v.title} className="bg-brand-bg rounded-xl p-5 border border-border">
                  <v.icon className="w-6 h-6 text-brand-secondary mb-3" />
                  <h3 className="font-semibold text-brand-primary text-sm mb-1">{v.title}</h3>
                  <p className="text-xs text-muted-foreground">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="bg-brand-primary rounded-2xl p-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "2018", label: "Founded" },
              { value: "200+", label: "Enterprise Clients" },
              { value: "1,000+", label: "Team Members" },
              { value: "15+", label: "Countries" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-brand-accent">{s.value}</p>
                <p className="text-white/60 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      {team.length > 0 && (
        <section className="py-20 bg-brand-bg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <p className="text-brand-secondary text-sm font-semibold uppercase tracking-widest mb-3">Leadership</p>
              <h2 className="text-3xl font-bold text-brand-primary">Meet Our Team</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {team.map((member) => (
                <div key={member.id} className="bg-white rounded-xl border border-border p-6 text-center hover:shadow-md transition-shadow">
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name}
                      className="w-20 h-20 rounded-full object-cover mx-auto mb-4" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-brand-secondary/10 flex items-center justify-center mx-auto mb-4 text-brand-secondary font-bold text-2xl">
                      {member.name[0]}
                    </div>
                  )}
                  <h3 className="font-semibold text-brand-primary">{member.name}</h3>
                  <p className="text-sm text-brand-secondary mt-0.5">{member.title}</p>
                  {member.department && <p className="text-xs text-muted-foreground mt-0.5">{member.department}</p>}
                  {member.bio && <p className="text-xs text-muted-foreground mt-3 line-clamp-3">{member.bio}</p>}
                  <div className="flex items-center justify-center gap-2 mt-4">
                    {member.linkedin && (
                      <a href={member.linkedin} target="_blank" rel="noopener noreferrer"
                        className="w-8 h-8 bg-brand-bg rounded-lg flex items-center justify-center text-muted-foreground hover:text-brand-secondary transition-colors">
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                    {member.email && (
                      <a href={`mailto:${member.email}`}
                        className="w-8 h-8 bg-brand-bg rounded-lg flex items-center justify-center text-muted-foreground hover:text-brand-secondary transition-colors">
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-brand-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Partner With Us?</h2>
          <p className="text-white/70 mb-8">Let's discuss how TELECENTRIX can support your business goals.</p>
          <Link href="/contact">
            <Button size="xl" className="bg-white text-brand-primary hover:bg-white/90">
              Get In Touch <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
