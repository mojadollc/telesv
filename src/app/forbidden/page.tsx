import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldOff } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-5">
        <ShieldOff className="w-8 h-8 text-amber-500" />
      </div>
      <h1 className="text-2xl font-bold text-brand-primary mb-2">Access Denied</h1>
      <p className="text-muted-foreground max-w-sm mb-6">
        You don't have permission to access this page. Contact your administrator if you believe this is an error.
      </p>
      <Link href="/dashboard">
        <Button variant="outline">Back to Dashboard</Button>
      </Link>
    </div>
  );
}
