import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "default" | "light" | "dark" | "icon-only";
  size?: "sm" | "md" | "lg";
  className?: string;
  href?: string;
}

const sizeMap = {
  sm: { icon: "w-7 h-7", iconText: "text-[10px]", name: "text-sm", sub: "text-[9px]" },
  md: { icon: "w-9 h-9", iconText: "text-xs", name: "text-base", sub: "text-[10px]" },
  lg: { icon: "w-12 h-12", iconText: "text-sm", name: "text-xl", sub: "text-xs" },
};

export function Logo({ variant = "default", size = "md", className, href = "/home" }: LogoProps) {
  const s = sizeMap[size];
  const isLight = variant === "light";
  const isDark = variant === "dark";

  return (
    <Link href={href} className={cn("flex items-center gap-2.5 select-none", className)}>
      {/* Icon mark */}
      <div
        className={cn(
          s.icon,
          "rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden",
          isLight ? "bg-white" : isDark ? "bg-brand-primary" : "bg-brand-accent"
        )}
      >
        {/* Inner geometric mark */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn(
              s.iconText,
              "font-black tracking-tighter leading-none",
              isLight ? "text-brand-primary" : isDark ? "text-brand-accent" : "text-brand-primary"
            )}
          >
            TX
          </span>
        </div>
        {/* Accent bar */}
        <div
          className={cn(
            "absolute bottom-0 left-0 right-0 h-0.5",
            isLight ? "bg-brand-secondary" : isDark ? "bg-brand-accent" : "bg-brand-secondary"
          )}
        />
      </div>

      {/* Wordmark */}
      {variant !== "icon-only" && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              s.name,
              "font-bold tracking-wide leading-none",
              isLight ? "text-white" : "text-brand-primary"
            )}
          >
            TELECENTRIX
          </span>
          <span
            className={cn(
              s.sub,
              "tracking-widest uppercase font-medium mt-0.5",
              isLight ? "text-white/50" : "text-muted-foreground"
            )}
          >
            Platform
          </span>
        </div>
      )}
    </Link>
  );
}

// Sidebar variant — used inside the dark sidebar
export function SidebarLogo({ href = "/home" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 select-none">
      <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center shrink-0 relative overflow-hidden">
        <span className="text-brand-primary font-black text-xs tracking-tighter">TX</span>
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-secondary" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-white font-bold text-sm tracking-wide leading-none">TELECENTRIX</span>
        <span className="text-white/40 text-[10px] tracking-widest uppercase mt-0.5">Platform</span>
      </div>
    </Link>
  );
}
