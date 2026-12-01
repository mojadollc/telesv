"use client";

import { Search } from "lucide-react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { NotificationBell } from "@/components/modules/notifications/notification-bell";

interface TopbarProps {
  title?: string;
}

export function Topbar({ title }: TopbarProps) {
  const { data: session } = useSession();

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {title && (
          <h1 className="text-lg font-semibold text-brand-primary hidden sm:block">{title}</h1>
        )}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search..."
            className="pl-9 pr-4 h-9 w-64 rounded-lg border border-input bg-brand-bg text-sm focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        <Avatar className="w-9 h-9 cursor-pointer">
          <AvatarImage src={(session?.user as any)?.avatar ?? ""} />
          <AvatarFallback>{getInitials(session?.user?.name ?? "U")}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
