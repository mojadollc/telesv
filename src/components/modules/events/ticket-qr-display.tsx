"use client";

import { QRCodeSVG } from "qrcode.react";

export function TicketQRDisplay({ qrPayload, ticketCode }: { qrPayload: string; ticketCode: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="p-3 bg-white border-2 border-brand-primary/10 rounded-xl">
        <QRCodeSVG
          value={qrPayload}
          size={180}
          level="H"
          includeMargin={false}
          fgColor="#102B50"
        />
      </div>
      <p className="text-xs text-muted-foreground font-mono">{ticketCode}</p>
    </div>
  );
}
