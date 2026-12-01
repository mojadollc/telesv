import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { can, isAdmin } from "@/lib/rbac";
import { AiModuleTabs } from "@/components/modules/ai/ai-module-tabs";
import { AiAuditLogTable } from "@/components/modules/ai/ai-audit-log";
import { AiSettingsPanel } from "@/components/modules/ai/ai-settings-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, History, Settings } from "lucide-react";

export const metadata = { title: "Telecentrix AI" };

export default async function AiPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!can(session.user.role, "ai:use")) redirect("/forbidden");

  const showAdmin = isAdmin(session.user.role);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-secondary flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="page-title">Telecentrix AI</h1>
            <p className="page-subtitle">Your intelligent business assistant</p>
          </div>
        </div>
      </div>

      {showAdmin ? (
        <Tabs defaultValue="chat">
          <TabsList>
            <TabsTrigger value="chat" className="flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5" />
              Assistant
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              Audit Log
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="mt-4">
            <div className="rounded-xl border border-border bg-white overflow-hidden" style={{ height: "calc(100vh - 280px)", minHeight: "500px" }}>
              <AiModuleTabs />
            </div>
          </TabsContent>

          <TabsContent value="audit" className="mt-4">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">AI Activity Audit Log</h2>
                <p className="card-description">All AI interactions, data accessed, and flagged inputs</p>
              </div>
              <AiAuditLogTable />
            </div>
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">AI Configuration</h2>
                <p className="card-description">Enable or disable AI modules for your organization</p>
              </div>
              <AiSettingsPanel />
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        <div className="rounded-xl border border-border bg-white overflow-hidden" style={{ height: "calc(100vh - 220px)", minHeight: "500px" }}>
          <AiModuleTabs />
        </div>
      )}
    </div>
  );
}
