"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getInitials, formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UserPlus, Search, MoreVertical, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useSession } from "next-auth/react";
import { can } from "@/lib/rbac";
import { UserRole } from "@prisma/client";

const ROLES = [
  { value: "ADMIN", label: "Administrator" },
  { value: "BDM", label: "Business Development Manager" },
  { value: "SALES_REP", label: "Sales Representative" },
  { value: "CLIENT_ADMIN", label: "Client Administrator" },
  { value: "CLIENT_MEMBER", label: "Client Member" },
  { value: "PARTNER_ADMIN", label: "Partner Administrator" },
  { value: "PARTNER_MEMBER", label: "Partner Member" },
  { value: "EVENT_MANAGER", label: "Event Manager" },
  { value: "TALENT_ADMIN", label: "Talent Administrator" },
  { value: "RECRUITER", label: "Recruiter" },
  { value: "HR_MANAGER", label: "HR Manager" },
  { value: "OPS_MANAGER", label: "Operations Manager" },
  { value: "OPS_SUPERVISOR", label: "Operations Supervisor" },
  { value: "TEAM_LEADER", label: "Team Leader" },
  { value: "AGENT", label: "BPO Agent" },
];

type User = {
  id: string; name: string; email: string; role: string; avatar?: string | null;
  active: boolean; emailVerified?: string | null; lastLogin?: string | null; title?: string | null;
};

type Invitation = {
  id: string; email: string; role: string; createdAt: string; expiresAt: string;
  acceptedAt?: string | null; revokedAt?: string | null;
  invitedBy: { name: string };
};

export default function TeamPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const role = (session?.user as any)?.role as UserRole | undefined;

  const [users, setUsers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: "", role: "AGENT" });
  const [inviting, setInviting] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editRole, setEditRole] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const canInvite = role && can(role, "users:invite");
  const canUpdate = role && can(role, "users:update");

  const loadData = useCallback(async () => {
    setLoading(true);
    const [usersRes, invitesRes] = await Promise.all([
      fetch(`/api/users?search=${encodeURIComponent(search)}`),
      canInvite ? fetch("/api/invitations") : Promise.resolve(null),
    ]);
    const usersData = await usersRes.json();
    if (usersData.success) setUsers(usersData.data.users);
    if (invitesRes) {
      const invData = await invitesRes.json();
      if (invData.success) setInvitations(invData.data);
    }
    setLoading(false);
  }, [search, canInvite]);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    const res = await fetch("/api/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inviteForm),
    });
    const data = await res.json();
    setInviting(false);
    if (res.ok) {
      toast({ title: "Invitation sent", description: data.data.message });
      setShowInvite(false);
      setInviteForm({ email: "", role: "AGENT" });
      loadData();
    } else {
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
  }

  async function handleUpdateUser() {
    if (!editUser) return;
    setSaving(true);
    const res = await fetch(`/api/users/${editUser.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: editRole, active: editActive }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast({ title: "User updated" });
      setEditUser(null);
      loadData();
    } else {
      toast({ title: "Error", description: data.error, variant: "destructive" });
    }
  }

  const pendingInvites = invitations.filter((i) => !i.acceptedAt && !i.revokedAt && new Date(i.expiresAt) > new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search team members..." className="pl-9"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {canInvite && (
          <Button onClick={() => setShowInvite(true)}>
            <UserPlus className="w-4 h-4" /> Invite member
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members ({users.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-brand-secondary" />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {users.map((user) => (
                <div key={user.id} className="flex items-center gap-4 px-6 py-4">
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarImage src={user.avatar ?? undefined} />
                    <AvatarFallback className="bg-brand-secondary/10 text-brand-secondary text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    {user.title && <p className="text-xs text-muted-foreground">{user.title}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={user.active ? "success" : "destructive"}>
                      {user.active ? "Active" : "Inactive"}
                    </Badge>
                    <Badge variant="outline">{user.role.replace(/_/g, " ")}</Badge>
                    {user.emailVerified
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-label="Email verified" />
                      : <XCircle className="w-4 h-4 text-amber-400" aria-label="Email not verified" />}
                  </div>
                  {canUpdate && (
                    <button
                      onClick={() => { setEditUser(user); setEditRole(user.role); setEditActive(user.active); }}
                      className="text-muted-foreground hover:text-foreground transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {users.length === 0 && (
                <p className="text-center text-muted-foreground py-8 text-sm">No team members found.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {canInvite && pendingInvites.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invitations ({pendingInvites.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {pendingInvites.map((inv) => (
                <div key={inv.id} className="flex items-center gap-4 px-6 py-4">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{inv.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Invited by {inv.invitedBy.name} · Expires {formatDate(inv.expiresAt)}
                    </p>
                  </div>
                  <Badge variant="outline">{inv.role.replace(/_/g, " ")}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Invite Dialog */}
      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="inviteEmail">Email address</Label>
              <Input id="inviteEmail" type="email" placeholder="colleague@company.com" required
                value={inviteForm.email} onChange={(e) => setInviteForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={inviteForm.role} onValueChange={(v) => setInviteForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
              <Button type="submit" disabled={inviting}>
                {inviting ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : "Send invitation"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="activeCheck" checked={editActive}
                onChange={(e) => setEditActive(e.target.checked)} className="w-4 h-4" />
              <Label htmlFor="activeCheck">Account active</Label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
              <Button onClick={handleUpdateUser} disabled={saving}>
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
