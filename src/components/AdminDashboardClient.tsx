"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Crown,
  Scissors,
  Users,
  Settings,
  Image as ImageIcon,
  Star,
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Award,
  RefreshCw,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatInr } from "@/lib/booking/engine";
import { buildWhatsAppDeepLink } from "@/lib/integrations/whatsapp";
import type {
  SiteSettings,
  ServiceCategory,
  Service,
  Stylist,
  Appointment,
  BridalEnquiry,
  PartnerBrand,
  GalleryItem,
  CuratedReview,
  ContactMessage,
} from "@/db/schema";

interface AdminAppointment extends Appointment {
  services: {
    id: number;
    serviceNameSnapshot: string;
    priceInrSnapshot: number;
  }[];
}

interface AdminOverviewData {
  user: { name: string; email: string; role: string };
  kpis: {
    totalAppointments: number;
    todayBookingsCount: number;
    bridalLeadsCount: number;
    unreadMessagesCount: number;
    confirmedRevenueInr: number;
    activeServicesCount: number;
  };
  integrations: {
    databaseMode: string;
    googleCalendar: string;
    whatsappCloud: string;
    geminiAi: string;
  };
  settings: SiteSettings;
  categories: ServiceCategory[];
  services: Service[];
  stylists: Stylist[];
  appointments: AdminAppointment[];
  bridalEnquiries: BridalEnquiry[];
  brands: PartnerBrand[];
  gallery: GalleryItem[];
  reviews: CuratedReview[];
  messages: ContactMessage[];
}

type AdminTab =
  | "agenda"
  | "bridal"
  | "services"
  | "stylists"
  | "settings"
  | "content"
  | "messages";

export function AdminDashboardClient() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("agenda");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<Partial<SiteSettings>>({});
  const [savingSettings, setSavingSettings] = useState(false);

  // New service form state
  const [newSvc, setNewSvc] = useState({
    categoryId: 1,
    name: "",
    description: "",
    audience: "unisex" as "women" | "men" | "unisex" | "bridal",
    priceInr: 1500,
    durationMin: 45,
    brandsUsed: "Wella Professionals",
    isFeatured: false,
  });

  // New stylist form state
  const [newStylist, setNewStylist] = useState({
    name: "",
    role: "",
    bio: "",
    experienceYears: 6,
    specialtiesText: "Precision Cuts, Hair Spa",
    imageUrl: "/story/metro-house-hero.jpg",
    googleCalendarId: "",
  });

  // New review & brand forms
  const [newReview, setNewReview] = useState({
    authorName: "",
    rating: 5,
    comment: "",
    serviceMentioned: "Haircut & Styling",
    stylistMentioned: "",
  });

  const [newBrand, setNewBrand] = useState({
    name: "",
    category: "Luxury Hair Care",
    origin: "Global",
    editorialNote: "",
  });

  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "looks",
    itemType: "photo" as "photo" | "video",
    imageUrl: "/portfolio/looks/01-bridal-lehenga.webp",
    videoUrl: "",
    serviceTag: "Bridal & Makeup",
    caption: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const fetchOverviewData = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      router.push("/admin/login");
      return null;
    }
    const json: AdminOverviewData = await res.json();
    return json;
  }, [router]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const json = await fetchOverviewData();
      if (json) {
        setData(json);
        setSettingsDraft(json.settings);
        if (json.categories[0]) {
          setNewSvc((prev) => ({
            ...prev,
            categoryId: prev.categoryId || json.categories[0].id,
          }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [fetchOverviewData]);

  useEffect(() => {
    let active = true;
    fetchOverviewData()
      .then((json) => {
        if (!active || !json) return;
        setData(json);
        setSettingsDraft(json.settings);
        if (json.categories[0]) {
          setNewSvc((prev) => ({
            ...prev,
            categoryId: prev.categoryId || json.categories[0].id,
          }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchOverviewData]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  const updateApptStatus = async (id: number, status: string) => {
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    showToast(`Appointment updated to "${status}"`);
    loadOverview();
  };

  const updateBridalStatus = async (id: number, status: string) => {
    await fetch("/api/admin/bridal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    showToast(`Bridal enquiry moved to "${status}"`);
    loadOverview();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salonName: settingsDraft.salonName,
          tagline: settingsDraft.tagline,
          announcementText: settingsDraft.announcementText,
          heroEyebrow: settingsDraft.heroEyebrow,
          heroTitle: settingsDraft.heroTitle,
          heroSubtitle: settingsDraft.heroSubtitle,
          founderName: settingsDraft.founderName,
          founderRole: settingsDraft.founderRole,
          founderBio: settingsDraft.founderBio,
          address: settingsDraft.address,
          shortLocation: settingsDraft.shortLocation,
          receptionPhone: settingsDraft.receptionPhone,
          mobilePhone: settingsDraft.mobilePhone,
          whatsappNumber: settingsDraft.whatsappNumber,
          email: settingsDraft.email,
          hoursLabel: settingsDraft.hoursLabel,
          mapsUrl: settingsDraft.mapsUrl,
          instagramUrl: settingsDraft.instagramUrl,
          facebookUrl: settingsDraft.facebookUrl,
          youtubeUrl: settingsDraft.youtubeUrl,
          googleRating: Number(settingsDraft.googleRating),
          googleReviewCount: Number(settingsDraft.googleReviewCount),
          yearsLegacy: Number(settingsDraft.yearsLegacy),
          happyClientsLabel: settingsDraft.happyClientsLabel,
          allowedPaymentModes:
            settingsDraft.allowedPaymentModes &&
            settingsDraft.allowedPaymentModes.length > 0
              ? settingsDraft.allowedPaymentModes
              : ["direct_no_prepay", "pay_at_salon_cash", "pay_online"],
          requireOnlinePayment: Boolean(settingsDraft.requireOnlinePayment),
        }),
      });
      if (res.ok) {
        showToast("Site content & settings saved live!");
        loadOverview();
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newSvc,
        categoryId: Number(newSvc.categoryId),
        priceInr: Number(newSvc.priceInr),
        durationMin: Number(newSvc.durationMin),
      }),
    });
    if (res.ok) {
      setNewSvc((p) => ({ ...p, name: "", description: "" }));
      showToast("Service added to live menu & AI Concierge!");
      loadOverview();
    }
  };

  const toggleServiceField = async (
    id: number,
    patch: Partial<Service>
  ) => {
    await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    showToast("Service updated");
    loadOverview();
  };

  const deleteService = async (id: number) => {
    await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    showToast("Service removed");
    loadOverview();
  };

  const createStylist = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/stylists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newStylist.name,
        role: newStylist.role,
        bio: newStylist.bio,
        experienceYears: Number(newStylist.experienceYears),
        specialties: newStylist.specialtiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: newStylist.imageUrl,
        googleCalendarId: newStylist.googleCalendarId || null,
      }),
    });
    if (res.ok) {
      setNewStylist((p) => ({ ...p, name: "", role: "", bio: "" }));
      showToast("Artist added to directory!");
      loadOverview();
    }
  };

  const deleteStylist = async (id: number) => {
    await fetch(`/api/admin/stylists?id=${id}`, { method: "DELETE" });
    showToast("Artist removed");
    loadOverview();
  };

  const mutateContent = async (payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast(msg);
      loadOverview();
    }
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-page)]">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-copper)]" />
      </div>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { key: "agenda", label: "Agenda", icon: Calendar, badge: data.kpis.totalAppointments },
    { key: "bridal", label: "Bridal Leads", icon: Crown, badge: data.kpis.bridalLeadsCount },
    { key: "services", label: "Services & ₹", icon: Scissors, badge: data.kpis.activeServicesCount },
    { key: "stylists", label: "Artists", icon: Users, badge: data.stylists.length },
    { key: "settings", label: "Site Content", icon: Settings },
    { key: "content", label: "Brands / Gallery / Reviews", icon: ImageIcon },
    { key: "messages", label: "Inbox", icon: Mail, badge: data.kpis.unreadMessagesCount },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Admin Topbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--rule-strong)] bg-[var(--bg-page)] text-[var(--text-primary)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-sans text-lg font-bold uppercase tracking-tight leading-none">
                METRO STUDIO — CMS &amp; AGENDA
              </h1>
              <p className="swiss-mono mt-1 text-[10px] text-[var(--text-muted)]">
                {data.user.name} ({data.user.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadOverview}
              title="Refresh data"
              className="swiss-mono inline-flex h-9 items-center border border-[var(--rule)] px-3 hover:border-[var(--rule-strong)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <ThemeToggle />
            <Link
              href="/"
              className="btn-swiss-outline swiss-mono inline-flex h-9 items-center gap-1.5 px-3.5"
            >
              LIVE SITE ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="swiss-mono inline-flex h-9 items-center gap-1.5 border border-[var(--rule)] px-3.5 text-[var(--text-secondary)] hover:border-red-600 hover:text-red-600"
            >
              SIGN OUT
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {toast && (
          <div className="mb-6 flex items-center gap-2 rounded-none border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </div>
        )}

        {/* KPI Cards + Integration Health */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="swiss-panel rounded-none p-5">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Today&apos;s Bookings (IST)
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold">
              {data.kpis.todayBookingsCount}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Total logged: {data.kpis.totalAppointments}
            </p>
          </div>

          <div className="swiss-panel rounded-none p-5">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Confirmed / Completed Value
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold text-[var(--accent-copper)]">
              {formatInr(data.kpis.confirmedRevenueInr)}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Bridal Leads: {data.kpis.bridalLeadsCount}
            </p>
          </div>

          <div className="swiss-panel rounded-none p-5">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Calendar &amp; WhatsApp
            </p>
            <p className="mt-2 text-xs">
              <strong>Google Calendar:</strong> {data.integrations.googleCalendar}
            </p>
            <p className="mt-1 text-xs">
              <strong>WhatsApp API:</strong> {data.integrations.whatsappCloud}
            </p>
          </div>

          <div className="swiss-panel rounded-none p-5">
            <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Database &amp; Gemini AI
            </p>
            <p className="mt-2 text-xs">
              <strong>DB:</strong> {data.integrations.databaseMode}
            </p>
            <p className="mt-1 text-xs">
              <strong>AI Concierge:</strong> {data.integrations.geminiAi}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[var(--rule)] pb-4">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2 rounded-none px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[var(--accent-copper)] text-[#0a1612]"
                    : "border border-[var(--rule)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-copper)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-none px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-black/20 text-[#0a1612]" : "bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: AGENDA */}
        {tab === "agenda" && (
          <div className="mt-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              Live Studio Appointments
            </h2>
            {data.appointments.length === 0 ? (
              <div className="swiss-panel rounded-none p-8 text-center text-sm text-[var(--text-secondary)]">
                No appointments booked yet. Bookings from <code>/book</code> will appear here immediately.
              </div>
            ) : (
              <div className="space-y-3">
                {data.appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="swiss-panel flex flex-col justify-between gap-4 rounded-none p-5 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--accent-copper)]">
                          {appt.bookingCode}
                        </span>
                        <span className="rounded-none bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold uppercase">
                          {appt.status}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          GCal: {appt.calendarSyncStatus}
                        </span>
                      </div>
                      <p className="font-semibold text-base">
                        {appt.customerName} ·{" "}
                        <span className="font-normal text-[var(--text-secondary)]">
                          {appt.customerPhone}
                        </span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong>{appt.appointmentDate}</strong> ({appt.startTime} – {appt.endTime} IST) · Artist:{" "}
                        <strong>{appt.stylistNameSnapshot}</strong> · Est.{" "}
                        <strong>{formatInr(appt.totalPriceInr)}</strong>
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Services: {appt.services.map((s) => s.serviceNameSnapshot).join(", ")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildWhatsAppDeepLink(
                          appt.customerPhone,
                          `Namaste ${appt.customerName}! Regarding your Metro The Salon booking ${appt.bookingCode} on ${appt.appointmentDate} at ${appt.startTime} IST.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-none bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-[#062111]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                      <select
                        value={appt.status}
                        onChange={(e) => updateApptStatus(appt.id, e.target.value)}
                        className="rounded-none border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed (+Review)</option>
                        <option value="cancelled">Cancelled (Free GCal)</option>
                        <option value="no_show">No-Show</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: BRIDAL PIPELINE */}
        {tab === "bridal" && (
          <div className="mt-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              Bridal &amp; Festive Enquiries Pipeline
            </h2>
            <div className="space-y-3">
              {data.bridalEnquiries.map((lead) => (
                <div
                  key={lead.id}
                  className="swiss-panel flex flex-col justify-between gap-4 rounded-none p-5 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--accent-copper)]">
                        {lead.enquiryCode}
                      </span>
                      <span className="rounded-none bg-[#7a1f2b]/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[var(--accent-copper)]">
                        {lead.packageType} · {lead.makeupTier}
                      </span>
                      <span className="text-xs font-semibold">
                        {formatInr(lead.estimatedMinInr)} – {formatInr(lead.estimatedMaxInr)}
                      </span>
                    </div>
                    <p className="font-semibold">
                      {lead.customerName} ({lead.customerPhone}) — Event Date:{" "}
                      <span className="text-[var(--accent-copper)]">{lead.eventDate}</span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Events: {(lead.eventsSelected || []).join(", ")} · {lead.venueType} · Family: {lead.familyMembersCount} · Trial: {lead.trialRequested ? "Yes" : "No"}
                    </p>
                    {lead.notes && (
                      <p className="text-xs italic text-[var(--text-muted)]">
                        &ldquo;{lead.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppDeepLink(
                        lead.customerPhone,
                        `Namaste ${lead.customerName}! Following up on your Metro Bridal Studio enquiry ${lead.enquiryCode} for ${lead.eventDate}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-none bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-[#062111]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Follow Up
                    </a>
                    <select
                      value={lead.status}
                      onChange={(e) => updateBridalStatus(lead.id, e.target.value)}
                      className="rounded-none border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="trial_booked">Trial Booked</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES & PRICING CMS */}
        {tab === "services" && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={createService}
              className="swiss-panel space-y-3 rounded-none p-5 lg:col-span-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">Add New Service</h2>
              <select
                value={newSvc.categoryId}
                onChange={(e) => setNewSvc({ ...newSvc, categoryId: Number(e.target.value) })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              >
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Service Name"
                value={newSvc.name}
                onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Editorial Description"
                value={newSvc.description}
                onChange={(e) => setNewSvc({ ...newSvc, description: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  min={50}
                  placeholder="Price ₹"
                  value={newSvc.priceInr}
                  onChange={(e) => setNewSvc({ ...newSvc, priceInr: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  required
                  min={15}
                  placeholder="Duration (min)"
                  value={newSvc.durationMin}
                  onChange={(e) => setNewSvc({ ...newSvc, durationMin: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                />
              </div>
              <select
                value={newSvc.audience}
                onChange={(e) =>
                  setNewSvc({
                    ...newSvc,
                    audience: e.target.value as "women" | "men" | "unisex" | "bridal",
                  })
                }
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              >
                <option value="unisex">Unisex</option>
                <option value="women">Women</option>
                <option value="men">Men</option>
                <option value="bridal">Bridal</option>
              </select>
              <input
                type="text"
                placeholder="Brands Used"
                value={newSvc.brandsUsed}
                onChange={(e) => setNewSvc({ ...newSvc, brandsUsed: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-botanical flex w-full items-center justify-center gap-1.5 rounded-none py-2.5 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" />
                Add Service
              </button>
            </form>

            <div className="space-y-3 lg:col-span-8">
              <h2 className="font-serif text-2xl font-semibold">
                All Services ({data.services.length})
              </h2>
              {data.services.map((svc) => (
                <div
                  key={svc.id}
                  className="swiss-panel flex flex-col justify-between gap-3 rounded-none p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-sm">{svc.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {svc.audience.toUpperCase()} · {svc.durationMin} min · {svc.brandsUsed}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      defaultValue={svc.priceInr}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 50 && val !== svc.priceInr) {
                          toggleServiceField(svc.id, { priceInr: val });
                        }
                      }}
                      aria-label={`Price for ${svc.name}`}
                      className="w-24 rounded-lg border border-[var(--rule)] bg-[var(--bg-page)] px-2.5 py-1 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        toggleServiceField(svc.id, { isFeatured: !svc.isFeatured })
                      }
                      className={`rounded-none px-2.5 py-1 text-[11px] font-medium ${
                        svc.isFeatured
                          ? "bg-[var(--accent-copper)] text-[#0a1612]"
                          : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                      }`}
                    >
                      {svc.isFeatured ? "Featured" : "Standard"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleServiceField(svc.id, { isActive: !svc.isActive })
                      }
                      className={`rounded-none px-2.5 py-1 text-[11px] font-medium ${
                        svc.isActive
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-red-500/15 text-red-500"
                      }`}
                    >
                      {svc.isActive ? "Active" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteService(svc.id)}
                      aria-label={`Delete ${svc.name}`}
                      className="rounded-none p-1.5 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: STYLISTS / ARTISTS CMS */}
        {tab === "stylists" && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={createStylist}
              className="swiss-panel space-y-3 rounded-none p-5 lg:col-span-4 h-fit"
            >
              <h2 className="font-serif text-2xl font-semibold">Add Specialist</h2>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newStylist.name}
                onChange={(e) => setNewStylist({ ...newStylist, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Role (e.g., Senior Colourist)"
                value={newStylist.role}
                onChange={(e) => setNewStylist({ ...newStylist, role: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Short Bio"
                value={newStylist.bio}
                onChange={(e) => setNewStylist({ ...newStylist, bio: e.target.value })}
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Specialties (comma separated)"
                value={newStylist.specialtiesText}
                onChange={(e) =>
                  setNewStylist({ ...newStylist, specialtiesText: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Google Calendar ID (optional)"
                value={newStylist.googleCalendarId}
                onChange={(e) =>
                  setNewStylist({ ...newStylist, googleCalendarId: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-botanical flex w-full items-center justify-center gap-1.5 rounded-none py-2.5 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" />
                Add Artist
              </button>
            </form>

            <div className="space-y-3 lg:col-span-8">
              <h2 className="font-serif text-2xl font-semibold">Studio Artists</h2>
              {data.stylists.map((st) => (
                <div
                  key={st.id}
                  className="swiss-panel flex items-center justify-between gap-4 rounded-none p-4"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {st.name} —{" "}
                      <span className="text-[var(--accent-copper)]">{st.role}</span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {st.experienceYears}+ yrs · {(st.specialties || []).join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteStylist(st.id)}
                    aria-label={`Remove ${st.name}`}
                    className="rounded-none p-2 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: GLOBAL SITE CONTENT & SETTINGS CMS */}
        {tab === "settings" && (
          <form
            onSubmit={saveSettings}
            className="swiss-panel mt-6 space-y-5 rounded-none p-6 sm:p-8"
          >
            <h2 className="font-serif text-3xl font-semibold">
              Global Site Content, Hero &amp; Contact Settings
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["salonName", "Salon Name"],
                  ["tagline", "Tagline"],
                  ["heroEyebrow", "Hero Eyebrow"],
                  ["heroTitle", "Hero Main Title"],
                  ["founderName", "Proprietor / Founder Name"],
                  ["founderRole", "Founder Role"],
                  ["receptionPhone", "Reception Phone"],
                  ["mobilePhone", "Mobile Phone"],
                  ["whatsappNumber", "WhatsApp Number (digits, e.g. 919974041007)"],
                  ["email", "Official Email"],
                  ["hoursLabel", "Opening Hours Label"],
                  ["shortLocation", "Short Location Label"],
                  ["instagramUrl", "Instagram URL"],
                  ["facebookUrl", "Facebook URL"],
                  ["youtubeUrl", "YouTube URL"],
                  ["mapsUrl", "Google Maps URL"],
                  ["happyClientsLabel", "Happy Clients Stat"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={String(settingsDraft[field] ?? "")}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, [field]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Google Rating
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={Number(settingsDraft.googleRating ?? 4.4).toFixed(1)}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({
                      ...p,
                      googleRating: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Google Reviews Count
                </label>
                <input
                  type="number"
                  value={settingsDraft.googleReviewCount ?? 1023}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({
                      ...p,
                      googleReviewCount: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Years of Legacy
                </label>
                <input
                  type="number"
                  value={settingsDraft.yearsLegacy ?? 66}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({
                      ...p,
                      yearsLegacy: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={settingsDraft.heroSubtitle ?? ""}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, heroSubtitle: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Founder Story Bio
              </label>
              <textarea
                rows={3}
                value={settingsDraft.founderBio ?? ""}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, founderBio: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Full Street Address
              </label>
              <input
                type="text"
                value={settingsDraft.address ?? ""}
                onChange={(e) =>
                  setSettingsDraft((p) => ({ ...p, address: e.target.value }))
                }
                className="mt-1 w-full border border-[var(--rule)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
              />
            </div>

            {/* Flexible Booking Payment Modes Configuration */}
            <fieldset className="border border-[var(--rule)] bg-[var(--bg-page)] p-4">
              <legend className="swiss-mono px-1 text-[var(--text-primary)]">
                Booking Payment Modes (Configurable)
              </legend>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Choose which payment options clients see when confirming an appointment (at least one must remain active).
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {(
                  [
                    ["direct_no_prepay", "Direct Reservation (No Prepayment)"],
                    ["pay_at_salon_cash", "Pay at Salon (Cash / UPI / Card)"],
                    ["pay_online", "Pay Online (UPI / Card Link)"],
                  ] as const
                ).map(([modeId, modeLabel]) => {
                  const currentModes =
                    settingsDraft.allowedPaymentModes || [
                      "direct_no_prepay",
                      "pay_at_salon_cash",
                      "pay_online",
                    ];
                  const isChecked = currentModes.includes(modeId);
                  return (
                    <label
                      key={modeId}
                      className="flex cursor-pointer items-center gap-2 border border-[var(--rule)] px-3 py-2.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? Array.from(new Set([...currentModes, modeId]))
                            : currentModes.filter((m) => m !== modeId);
                          if (next.length === 0) return;
                          setSettingsDraft((p) => ({
                            ...p,
                            allowedPaymentModes: next,
                          }));
                        }}
                      />
                      <span>{modeLabel}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={savingSettings}
              className="btn-botanical inline-flex items-center gap-2 rounded-none px-7 py-3 text-sm font-semibold"
            >
              {savingSettings && <Loader2 className="h-4 w-4 animate-spin" />}
              Save All Website Settings
            </button>
          </form>
        )}

        {/* TAB 6: BRANDS, GALLERY & REVIEWS CMS */}
        {tab === "content" && (
          <div className="mt-6 space-y-10">
            {/* Curated Reviews */}
            <section className="swiss-panel rounded-none p-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-[var(--accent-copper)]" />
                <h2 className="font-serif text-2xl font-semibold">
                  Curated Google Reviews ({data.reviews.length})
                </h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateContent(
                    {
                      entity: "review",
                      op: "create",
                      data: {
                        authorName: newReview.authorName,
                        rating: Number(newReview.rating),
                        comment: newReview.comment,
                        serviceMentioned: newReview.serviceMentioned,
                        stylistMentioned: newReview.stylistMentioned || null,
                      },
                    },
                    "Verified review added!"
                  );
                  setNewReview({
                    authorName: "",
                    rating: 5,
                    comment: "",
                    serviceMentioned: "Haircut & Styling",
                    stylistMentioned: "",
                  });
                }}
                className="mt-4 grid gap-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Client Name"
                  value={newReview.authorName}
                  onChange={(e) =>
                    setNewReview({ ...newReview, authorName: e.target.value })
                  }
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Service Mentioned"
                  value={newReview.serviceMentioned}
                  onChange={(e) =>
                    setNewReview({ ...newReview, serviceMentioned: e.target.value })
                  }
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Review Comment"
                  value={newReview.comment}
                  onChange={(e) =>
                    setNewReview({ ...newReview, comment: e.target.value })
                  }
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="btn-botanical rounded-none px-4 py-2 text-xs font-semibold"
                >
                  + Add Review
                </button>
              </form>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {data.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex items-start justify-between gap-3 rounded-none border border-[var(--rule)] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold">
                        {rev.authorName} ({rev.rating}★) · {rev.serviceMentioned}
                      </p>
                      <p className="mt-1 text-[var(--text-secondary)]">{rev.comment}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete review by ${rev.authorName}`}
                      onClick={() =>
                        mutateContent(
                          { entity: "review", op: "delete", id: rev.id },
                          "Review deleted"
                        )
                      }
                      className="text-red-500 hover:opacity-75"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Partner Brands */}
            <section className="swiss-panel rounded-none p-6">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[var(--accent-copper)]" />
                <h2 className="font-serif text-2xl font-semibold">
                  Partner Brands Editorial Showcase ({data.brands.length})
                </h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateContent(
                    { entity: "brand", op: "create", data: newBrand },
                    "Partner brand added!"
                  );
                  setNewBrand({
                    name: "",
                    category: "Luxury Hair Care",
                    origin: "Global",
                    editorialNote: "",
                  });
                }}
                className="mt-4 grid gap-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Brand Name"
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newBrand.category}
                  onChange={(e) =>
                    setNewBrand({ ...newBrand, category: e.target.value })
                  }
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Editorial Note"
                  value={newBrand.editorialNote}
                  onChange={(e) =>
                    setNewBrand({ ...newBrand, editorialNote: e.target.value })
                  }
                  className="rounded-xl border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="btn-botanical rounded-none px-4 py-2 text-xs font-semibold"
                >
                  + Add Brand
                </button>
              </form>
              <div className="mt-4 flex flex-wrap gap-2">
                {data.brands.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-2 rounded-none border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-1.5 text-xs"
                  >
                    <strong>{b.name}</strong> ({b.origin})
                    <button
                      type="button"
                      onClick={() =>
                        mutateContent(
                          { entity: "brand", op: "delete", id: b.id },
                          "Brand removed"
                        )
                      }
                      className="text-red-500"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </section>

            {/* Portfolio Photos & Video Reels */}
            <section className="swiss-panel rounded-none p-6">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[var(--accent-copper)]" />
                <h2 className="swiss-heading text-2xl uppercase">
                  Portfolio Photos &amp; Video Reels ({data.gallery.length})
                </h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateContent(
                    {
                      entity: "gallery",
                      op: "create",
                      data: {
                        ...newGallery,
                        videoUrl:
                          newGallery.itemType === "video"
                            ? newGallery.videoUrl.trim() || null
                            : null,
                      },
                    },
                    "Portfolio item published!"
                  );
                  setNewGallery({
                    title: "",
                    category: "looks",
                    itemType: "photo",
                    imageUrl: "/portfolio/looks/01-bridal-lehenga.webp",
                    videoUrl: "",
                    serviceTag: "Bridal & Makeup",
                    caption: "",
                  });
                }}
                className="mt-4 grid gap-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Title (e.g. Wolf Cut Reel or Bridal Look)"
                  value={newGallery.title}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, title: e.target.value })
                  }
                  className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                <select
                  value={newGallery.itemType}
                  onChange={(e) => {
                    const itemType = e.target.value as "photo" | "video";
                    setNewGallery({
                      ...newGallery,
                      itemType,
                      category: itemType === "video" ? "reels" : "looks",
                    });
                  }}
                  className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                >
                  <option value="photo">Photo</option>
                  <option value="video">Video Reel (YouTube)</option>
                </select>
                <select
                  value={newGallery.category}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, category: e.target.value })
                  }
                  className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                >
                  <option value="reels">Our Latest Looks (Reels)</option>
                  <option value="looks">Hair, Makeup &amp; Beauty</option>
                  <option value="salon">Inside the Salon</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Image / Poster URL (/portfolio/...)"
                  value={newGallery.imageUrl}
                  onChange={(e) =>
                    setNewGallery({ ...newGallery, imageUrl: e.target.value })
                  }
                  className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                />
                {newGallery.itemType === "video" ? (
                  <input
                    type="text"
                    required
                    placeholder="YouTube Video ID or Shorts URL"
                    value={newGallery.videoUrl}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, videoUrl: e.target.value })
                    }
                    className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                  />
                ) : (
                  <input
                    type="text"
                    placeholder="Service Tag (e.g. Bridal & Makeup)"
                    value={newGallery.serviceTag}
                    onChange={(e) =>
                      setNewGallery({
                        ...newGallery,
                        serviceTag: e.target.value,
                      })
                    }
                    className="border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                  />
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Caption"
                    value={newGallery.caption}
                    onChange={(e) =>
                      setNewGallery({ ...newGallery, caption: e.target.value })
                    }
                    className="flex-1 border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="btn-botanical shrink-0 px-4 py-2 text-xs font-semibold"
                  >
                    + Add
                  </button>
                </div>
              </form>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.gallery.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-2 border border-[var(--rule)] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {g.itemType === "video" ? "▶ " : ""}
                        {g.title}
                      </p>
                      <p className="truncate text-[var(--text-muted)]">
                        {g.category} · {g.videoUrl ? `YT:${g.videoUrl}` : g.imageUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete portfolio item ${g.title}`}
                      onClick={() =>
                        mutateContent(
                          { entity: "gallery", op: "delete", id: g.id },
                          "Portfolio item deleted"
                        )
                      }
                      className="text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 7: CONTACT INBOX */}
        {tab === "messages" && (
          <div className="mt-6 space-y-3">
            <h2 className="font-serif text-2xl font-semibold">
              Contact Form Messages ({data.messages.length})
            </h2>
            {data.messages.length === 0 ? (
              <div className="swiss-panel rounded-none p-8 text-center text-sm text-[var(--text-secondary)]">
                No contact messages yet.
              </div>
            ) : (
              data.messages.map((m) => (
                <div
                  key={m.id}
                  className="swiss-panel flex flex-col justify-between gap-3 rounded-none p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {m.name} ({m.phone}) —{" "}
                      <span className="text-[var(--accent-copper)]">
                        {m.serviceInterest}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {m.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppDeepLink(
                        m.phone,
                        `Namaste ${m.name}! Thank you for messaging Metro The Salon regarding ${m.serviceInterest}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-none bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-[#062111]"
                    >
                      Reply WhatsApp
                    </a>
                    <select
                      value={m.status}
                      onChange={(e) =>
                        mutateContent(
                          {
                            entity: "message",
                            op: "update",
                            id: m.id,
                            data: { status: e.target.value },
                          },
                          "Message status updated"
                        )
                      }
                      className="rounded-none border border-[var(--rule)] bg-[var(--bg-page)] px-3 py-1.5 text-xs"
                    >
                      <option value="unread">Unread</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
