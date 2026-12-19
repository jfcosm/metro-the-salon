"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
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
          : "Appointment rescheduled successfully."
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="swiss-mono text-[var(--text-muted)]">LOADING BOOKING...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="swiss-heading text-3xl uppercase">Booking Not Found</h1>
        <Link
          href="/book"
          className="btn-botanical swiss-mono mt-6 inline-block px-6 py-3.5"
        >
          BOOK NEW SESSION →
        </Link>
      </div>
    );
  }

  const { appointment, services } = data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-8">
      <div className="swiss-panel-strong p-8">
        <span className="swiss-mono text-[var(--text-muted)]">
          MANAGE RESERVATION · {appointment.bookingCode}
        </span>
        <h1 className="swiss-heading mt-2 text-3xl uppercase">
          {appointment.customerName}
        </h1>

        <dl className="mt-6 divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm">
          <div className="flex justify-between py-3">
            <dt className="swiss-mono text-[var(--text-muted)]">STATUS</dt>
            <dd className="swiss-mono font-semibold">{appointment.status}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="swiss-mono text-[var(--text-muted)]">SCHEDULED</dt>
            <dd className="font-mono">
              {appointment.appointmentDate} · {appointment.startTime}–
              {appointment.endTime} IST
            </dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="swiss-mono text-[var(--text-muted)]">ARTIST</dt>
            <dd>{appointment.stylistNameSnapshot}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="swiss-mono text-[var(--text-muted)]">SERVICES</dt>
            <dd className="text-right">
              {services.map((s) => s.serviceNameSnapshot).join(", ")}
            </dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="swiss-mono text-[var(--text-muted)]">ESTIMATE</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {formatInr(appointment.totalPriceInr)}
            </dd>
          </div>
        </dl>

        {statusMessage && (
          <div className="mt-5 border border-[var(--rule-strong)] bg-[var(--bg-subtle)] p-3.5 text-xs font-medium">
            {statusMessage}
          </div>
        )}

        {appointment.status !== "cancelled" && (
          <div className="mt-8 space-y-4">
            <h2 className="swiss-mono text-[var(--text-muted)]">
              RESCHEDULE OR CANCEL
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                min={getTodayIstDateString()}
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 font-mono text-sm"
              />
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full border border-[var(--rule-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 font-mono text-sm"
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
                className="btn-botanical swiss-mono px-5 py-3"
              >
                UPDATE TIME →
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction("cancel")}
                className="swiss-mono border border-red-600/60 px-5 py-3 text-red-600 hover:bg-red-600 hover:text-white"
              >
                CANCEL APPOINTMENT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
