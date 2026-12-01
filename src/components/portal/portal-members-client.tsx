"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, UserPlus, Trash2, Mail } from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Member {
  id: string;
  active: boolean;
  user: { id: string; name: string; email: string; role: string; title: string | null; lastLogin: string | null };
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

interface Props {
  orgId: string;
  members: Member[];
  invitations: Invitation[];
  currentUserId: string;
}

const PORTAL_ROLES = [
  { value: "CLIENT_ADMIN", label: "Client Admin" },
  { value: "CLIENT_MEMBER", label: "Client Member" },
  { value: "PARTNER_ADMIN", label: "Partner Admin" },
  { value: "PARTNER_MEMBER", label: "Partner Member" },
];

export function PortalMembersClient({ orgId, members: initial, invitations: initialInvites, currentUserId }: Props) {
  const router = useRouter();
  const [members, setMembers] = useState(initial);
  const [invitations, setInvitations] = useState(initialInvites);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: "", role: "CLIENT_MEMBER" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function invite() {
    if (!inviteForm.email) { setError("Email required."); return; }
    setLoading(true); setError("");
    const res = await fetch(`/api/portal/orgs/${orgId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inviteForm),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error ?? "Failed to invite."); setLoading(false); return; }
    setInvitations((prev) => [data.invitation, ...prev]);
    setInviteOpen(false);
    setInviteForm({ email: "", role: "CLIENT_MEMBER" });
    setLoading(false);
  }

  async function removeMember(userId: string) {
    if (!confirm("Remove this member?")) return;
    await fetch(`/api/portal/orgs/${orgId}/members?userId=${userId}`, { method: "DELETE" });
    setMembers((prev) => prev.filter((m) => m.user.id !== userId));
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-subtitle">Manage who has access to your portal.</p>
        </div>
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          <UserPlus className="w-4 h-4 mr-1.5" />Invite Member
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden mb-6">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="font-semibold text-sm text-brand-primary flex items-center gap-2"><Users className="w-4 h-4" />Active Members ({members.filter((m) => m.active).length})</h2>
        </div>
        <div className="divide-y divide-border">
          {members.filter((m) => m.active).map((m) => (
            <div key={m.id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {getInitials(m.user.name)}
                </div>
                <div>
                  <p className="font-medium text-sm text-brand-primary">{m.user.name}</p>
                  <p className="text-xs text-muted-foreground">{m.user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground bg-brand-bg px-2 py-1 rounded-full border border-border">
                  {m.user.role.replace(/_/g, " ")}
                </span>
                {m.user.id !== currentUserId && (
                  <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 hover:text-red-600" onClick={() => removeMember(m.user.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {invitations.length > 0 && (
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-semibold text-sm text-brand-primary flex items-center gap-2"><Mail className="w-4 h-4" />Pending Invitations</h2>
          </div>
          <div className="divide-y divide-border">
            {invitations.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium text-sm text-brand-primary">{inv.email}</p>
                  <p className="text-xs text-muted-foreground">{inv.role.replace(/_/g, " ")} · Invited {new Date(inv.createdAt).toLocaleDateString("en-AU", { dateStyle: "medium" })}</p>
                </div>
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Invite a Member</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            {error && <p className="text-sm text-red-500">{error}</p>}
            <div>
              <Label>Email Address</Label>
              <Input className="mt-1" type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} placeholder="colleague@company.com" />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={inviteForm.role} onValueChange={(v) => setInviteForm({ ...inviteForm, role: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PORTAL_ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button onClick={invite} disabled={loading}>{loading ? "Sending…" : "Send Invitation"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
