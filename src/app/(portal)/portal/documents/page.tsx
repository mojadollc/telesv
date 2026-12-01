import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { isPortalUser } from "@/modules/portal";
import { DOCUMENT_CATEGORIES } from "@/modules/portal";
import { EmptyState } from "@/components/shared/empty-state";
import { FileText, Download } from "lucide-react";

export default async function PortalDocumentsPage() {
  const session = await getSession();
  if (!session || !isPortalUser(session.user.role)) redirect("/login");

  const documents = await prisma.portalDocument.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
  });

  const byCategory = DOCUMENT_CATEGORIES.map((cat) => ({
    ...cat,
    docs: documents.filter((d) => d.category === cat.value),
  })).filter((cat) => cat.docs.length > 0);

  const uncategorised = documents.filter((d) => !DOCUMENT_CATEGORIES.find((c) => c.value === d.category));

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">Document Library</h1>
        <p className="page-subtitle">Contracts, agreements, reports and shared files.</p>
      </div>

      {documents.length === 0 ? (
        <EmptyState icon={FileText} title="No documents yet" description="Documents shared by your account manager will appear here." />
      ) : (
        <div className="space-y-8">
          {byCategory.map((cat) => (
            <div key={cat.value}>
              <h2 className="font-semibold text-brand-primary mb-3">{cat.label}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {cat.docs.map((doc) => (
                  <DocCard key={doc.id} doc={doc} />
                ))}
              </div>
            </div>
          ))}
          {uncategorised.length > 0 && (
            <div>
              <h2 className="font-semibold text-brand-primary mb-3">Other</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {uncategorised.map((doc) => <DocCard key={doc.id} doc={doc} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DocCard({ doc }: { doc: { id: string; name: string; description: string | null; url: string; version: string | null; createdAt: Date; mimeType: string | null } }) {
  return (
    <a href={doc.url} target="_blank" rel="noopener noreferrer"
      className="bg-white rounded-2xl border border-border shadow-sm p-4 flex items-start gap-3 hover:shadow-md transition-shadow group">
      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
        <FileText className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-brand-primary truncate group-hover:text-brand-secondary transition-colors">{doc.name}</p>
        {doc.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{doc.description}</p>}
        <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
          {doc.version && <span>v{doc.version}</span>}
          <span>{new Date(doc.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</span>
        </div>
      </div>
      <Download className="w-4 h-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}
