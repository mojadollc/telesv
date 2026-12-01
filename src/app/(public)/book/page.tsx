import { Metadata } from "next";
import { BookingWizard } from "@/components/modules/appointments/booking-wizard";

export const metadata: Metadata = {
  title: "Book an Appointment | TELECENTRIX",
  description: "Schedule a consultation or meeting with the TELECENTRIX team.",
};

export default function BookPage() {
  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-primary">Book an Appointment</h1>
          <p className="text-muted-foreground mt-2">
            Schedule a consultation with our team. We&apos;ll confirm your booking by email.
          </p>
        </div>
        <BookingWizard />
      </div>
    </div>
  );
}
