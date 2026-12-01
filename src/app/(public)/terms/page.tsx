import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "TELECENTRIX Terms and Conditions — the rules and guidelines governing use of our platform and services.",
};

export default function TermsPage() {
  return (
    <div>
      <section className="bg-brand-primary py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-4xl font-bold text-white">Terms and Conditions</h1>
          <p className="text-white/60 mt-2 text-sm">Last updated: January 2024</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="space-y-8 text-muted-foreground">
            {[
              {
                title: "1. Acceptance of Terms",
                content: "By accessing and using the TELECENTRIX platform and services, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.",
              },
              {
                title: "2. Use of Services",
                content: "You agree to use our services only for lawful purposes and in accordance with these Terms. You agree not to use our services in any way that violates applicable laws or regulations, or that infringes the rights of others.",
              },
              {
                title: "3. Account Registration",
                content: "To access certain features of our platform, you must register for an account. You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate. You are responsible for maintaining the confidentiality of your account credentials.",
              },
              {
                title: "4. Intellectual Property",
                content: "The TELECENTRIX platform, including all content, features, and functionality, is owned by TELECENTRIX and is protected by copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.",
              },
              {
                title: "5. Service Level Agreements",
                content: "TELECENTRIX commits to maintaining platform availability of 99.9% uptime, excluding scheduled maintenance windows. Specific SLA terms for BPO services are defined in individual service agreements.",
              },
              {
                title: "6. Confidentiality",
                content: "Both parties agree to maintain the confidentiality of proprietary information shared during the course of the business relationship. This obligation survives the termination of any service agreement.",
              },
              {
                title: "7. Limitation of Liability",
                content: "To the maximum extent permitted by law, TELECENTRIX shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use our services.",
              },
              {
                title: "8. Termination",
                content: "We reserve the right to terminate or suspend your account and access to our services at our sole discretion, without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.",
              },
              {
                title: "9. Governing Law",
                content: "These Terms shall be governed by and construed in accordance with applicable laws. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the competent courts.",
              },
              {
                title: "10. Changes to Terms",
                content: "We reserve the right to modify these Terms at any time. We will provide notice of significant changes by updating the 'Last updated' date. Your continued use of our services after such changes constitutes acceptance of the new Terms.",
              },
            ].map((section) => (
              <div key={section.title}>
                <h2 className="text-xl font-bold text-brand-primary mb-3">{section.title}</h2>
                <p className="leading-relaxed">{section.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
