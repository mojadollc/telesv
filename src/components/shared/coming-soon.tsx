import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ComingSoonProps {
  module: string;
  phase: number;
  description: string;
}

export function ComingSoon({ module, phase, description }: ComingSoonProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 bg-brand-primary/5 rounded-2xl flex items-center justify-center mb-5">
        <Construction className="w-8 h-8 text-brand-secondary" />
      </div>
      <Badge variant="secondary" className="mb-4">
        Phase {String(phase).padStart(2, "0")}
      </Badge>
      <h2 className="text-2xl font-bold text-brand-primary mb-2">{module}</h2>
      <p className="text-muted-foreground max-w-sm">{description}</p>
      <p className="text-xs text-muted-foreground/60 mt-6">
        This module is scheduled for Phase {String(phase).padStart(2, "0")} of the TELECENTRIX development roadmap.
      </p>
    </div>
  );
}
