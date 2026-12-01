"use client";

import { Bell } from "lucide-react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

export function PortalTopbar() {
  const { data: session } = useSession();

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground bg-brand-bg px-3 py-1 rounded-full border border-border">
          Client Portal
        </span>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-brand-bg transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
        </button>
        <Avatar className="w-9 h-9 cursor-pointer">
          <AvatarImage src={(session?.user as any)?.avatar ?? ""} />
          <AvatarFallback>{getInitials(session?.user?.name ?? "U")}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
