"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ServiceInquiryForm } from "./inquiry-form";
import { FileText, Calendar } from "lucide-react";

interface Props {
  serviceId?: string;
  serviceName?: string;
  variant?: "quote" | "consultation";
  className?: string;
}

export function InquiryButton({ serviceId, serviceName, variant = "quote", className }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant={variant === "quote" ? "default" : "outline"}
        className={className}
      >
        {variant === "quote"
          ? <><FileText className="w-4 h-4 mr-2" />Request a Quote</>
          : <><Calendar className="w-4 h-4 mr-2" />Book a Consultation</>
        }
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-brand-primary">
                    {variant === "quote" ? "Request a Quote" : "Book a Consultation"}
                  </h2>
                  {serviceName && <p className="text-sm text-muted-foreground mt-0.5">for {serviceName}</p>}
                </div>
                <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-2xl leading-none">&times;</button>
              </div>
            </div>
            <div className="p-6">
              <ServiceInquiryForm serviceId={serviceId} serviceName={serviceName} onClose={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
