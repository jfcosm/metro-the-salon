"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { formatInr, getTodayIstDateString } from "@/lib/booking/engine";

interface ManagePayload {
  appointment: {
    bookingCode: string;
    customerName: string;
    stylistNameSnapshot: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    totalPriceInr: number;
    status: string;
  };
  services: { id: number; serviceNameSnapshot: string; priceInrSnapshot: number }[];
}

export default function ManageBookingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [data, setData] = useState<ManagePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState(getTodayIstDateString());
  const [newTime, setNewTime] = useState("11:00");
  const [statusMessage, setStatusMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/booking/manage/${token}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        setData(payload);
        if (payload?.appointment?.appointmentDate) {
          setNewDate(payload.appointment.appointmentDate);
          setNewTime(payload.appointment.startTime);
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleAction = async (action: "reschedule" | "cancel") => {
    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch(`/api/booking/manage/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "cancel"
            ? { action: "cancel" }
            : { action: "reschedule", date: newDate, startTime: newTime }
        ),
      });
      const out = await res.json();
      if (!res.ok) {
        setStatusMessage(out.error || "Action failed");
        return;
      }
      setData((prev) =>
        prev ? { ...prev, appointment: out.appointment } : prev
      );
      setStatusMessage(
        action === "cancel"
          ? "Appointment cancelled and removed from Metro's calendar."
          : "Appointment rescheduled successfully!"
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-copper)]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <XCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-4 font-serif text-3xl font-semibold">
          Booking Not Found
        </h1>
        <Link
          href="/book"
          className="btn-copper mt-6 inline-block rounded-full px-6 py-3 text-sm"
        >
          Book a New Session
        </Link>
      </div>
    );
  }

  const { appointment, services } = data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="surface-card rounded-3xl p-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-copper)]">
          Manage Appointment · {appointment.bookingCode}
        </span>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--text-primary)]">
          Hello, {appointment.customerName}
        </h1>

        <div className="mt-5 space-y-2 rounded-2xl bg-[var(--bg-subtle)] p-4 text-sm">
          <p>
            <strong>Status:</strong>{" "}
            <span className="uppercase text-[var(--accent-copper)]">
              {appointment.status}
            </span>
          </p>
          <p>
            <strong>Scheduled:</strong> {appointment.appointmentDate} ·{" "}
            {appointment.startTime} – {appointment.endTime} IST
          </p>
          <p>
            <strong>Artist:</strong> {appointment.stylistNameSnapshot}
          </p>
          <p>
            <strong>Services:</strong>{" "}
            {services.map((s) => s.serviceNameSnapshot).join(", ")}
          </p>
          <p>
            <strong>Estimated Total:</strong> {formatInr(appointment.totalPriceInr)}
          </p>
        </div>

        {statusMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/15 p-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {statusMessage}
          </div>
        )}

        {appointment.status !== "cancelled" && (
          <div className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-6">
            <h2 className="font-serif text-xl font-semibold">
              Need to Reschedule?
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent-copper)]" />
                <input
                  type="date"
                  min={getTodayIstDateString()}
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2.5 pl-10 pr-3 text-sm"
                />
              </div>
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              >
                {[
                  "09:00",
                  "10:00",
                  "11:00",
                  "12:00",
                  "14:00",
                  "15:00",
                  "16:00",
                  "17:00",
                  "18:00",
                ].map((time) => (
                  <option key={time} value={time}>
                    {time} IST
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction("reschedule")}
                className="btn-copper rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Update Time
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction("cancel")}
                className="rounded-full border border-red-500/40 px-5 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-500/10"
              >
                Cancel Appointment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
