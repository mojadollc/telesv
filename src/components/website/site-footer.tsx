import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { prisma } from "@/lib/prisma";
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";

async function getFooterSettings() {
  const settings = await prisma.siteSettings.findMany({
    where: { key: { in: ["footer", "social", "contact_info"] } },
  });
  const map: Record<string, any> = {};
  settings.forEach((s) => { map[s.key] = s.value; });
  return map;
}

const footerLinks = {
  Company: [
    { href: "/about", label: "About Us" },
    { href: "/partners", label: "Our Partners" },
    { href: "/careers", label: "Careers" },
    { href: "/contact", label: "Contact" },
  ],
  Services: [
    { href: "/services", label: "BPO Services" },
    { href: "/solar", label: "Solar Energy" },
    { href: "/talent", label: "8Star Talent" },
    { href: "/events", label: "Events" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms & Conditions" },
  ],
};

export async function SiteFooter() {
  const settings = await getFooterSettings().catch(() => ({} as Record<string, any>));
  const social = (settings.social as any) ?? {};
  const contactInfo = (settings.contact_info as any) ?? {};

  return (
    <footer className="bg-brand-primary text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Logo variant="light" size="md" />
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              TELECENTRIX delivers world-class BPO services, solar energy solutions, talent recruitment, and enterprise technology.
            </p>
            <div className="space-y-2 text-sm text-white/60">
              {contactInfo.email && (
                <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 shrink-0" />
                  {contactInfo.email}
                </a>
              )}
              {contactInfo.phone && (
                <a href={`tel:${contactInfo.phone}`} className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 shrink-0" />
                  {contactInfo.phone}
                </a>
              )}
              {contactInfo.address && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  {contactInfo.address}
                </p>
              )}
            </div>
            {/* Social */}
            <div className="flex items-center gap-3 pt-2">
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noopener noreferrer"
                  className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-secondary transition-colors" aria-label="LinkedIn">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener noreferrer"
                  className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-secondary transition-colors" aria-label="Facebook">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} target="_blank" rel="noopener noreferrer"
                  className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-secondary transition-colors" aria-label="Twitter/X">
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer"
                  className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-brand-secondary transition-colors" aria-label="Instagram">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-white font-semibold text-sm mb-4">{group}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}
                      className="text-white/50 text-sm hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} TELECENTRIX. All rights reserved. BPO · Business Solutions · Client Partnerships · Talent
          </p>
          <p className="text-white/20 text-xs">telecntrx.payroo.xyz</p>
        </div>
      </div>
    </footer>
  );
}
