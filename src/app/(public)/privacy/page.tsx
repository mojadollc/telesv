import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "TELECENTRIX Privacy Policy — how we collect, use, and protect your personal information.",
};

export default function PrivacyPage() {
  return (
    <div>
      <section className="bg-brand-primary py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
          <p className="text-white/60 mt-2 text-sm">Last updated: January 2024</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 prose prose-slate max-w-none">
          <div className="space-y-8 text-muted-foreground">
            {[
              {
                title: "1. Information We Collect",
                content: "We collect information you provide directly to us, such as when you create an account, submit a contact form, or use our services. This includes: name, email address, phone number, company name, and any other information you choose to provide. We also collect information automatically when you use our platform, including log data, device information, and usage data.",
              },
              {
                title: "2. How We Use Your Information",
                content: "We use the information we collect to: provide, maintain, and improve our services; process transactions and send related information; send technical notices and support messages; respond to your comments and questions; and send marketing communications (with your consent).",
              },
              {
                title: "3. Information Sharing",
                content: "We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy. We may share information with service providers who assist us in operating our platform, conducting our business, or serving our users, provided those parties agree to keep this information confidential.",
              },
              {
                title: "4. Data Security",
                content: "We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes encryption of data in transit and at rest, regular security assessments, and access controls.",
              },
              {
                title: "5. Data Retention",
                content: "We retain your personal information for as long as necessary to provide our services and fulfill the purposes outlined in this policy, unless a longer retention period is required by law.",
              },
              {
                title: "6. Your Rights",
                content: "You have the right to access, correct, or delete your personal information. You may also have the right to restrict or object to certain processing of your data. To exercise these rights, please contact us at admin@telecntrx.payroo.xyz.",
              },
              {
                title: "7. Cookies",
                content: "We use cookies and similar tracking technologies to track activity on our platform and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.",
              },
              {
                title: "8. Changes to This Policy",
                content: "We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the 'Last updated' date.",
              },
              {
                title: "9. Contact Us",
                content: "If you have any questions about this Privacy Policy, please contact us at admin@telecntrx.payroo.xyz or through our contact form.",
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
