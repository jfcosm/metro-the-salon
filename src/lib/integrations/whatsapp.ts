export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
      process.env.WHATSAPP_ACCESS_TOKEN?.trim()
  );
}

export function normalizeIndianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppDeepLink(
  businessPhone: string,
  message: string
): string {
  const normalized = normalizeIndianPhone(businessPhone || "919974041007");
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export async function sendWhatsAppMessage(
  toPhone: string,
  body: string
): Promise<{ status: "sent" | "sandbox" | "failed" }> {
  if (!isWhatsAppConfigured()) {
    return { status: "sandbox" };
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
  const token = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
  const normalizedTo = normalizeIndianPhone(toPhone);

  try {
    const res = await fetch(
      `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: normalizedTo,
          type: "text",
          text: {
            preview_url: false,
            body,
          },
        }),
      }
    );

    if (!res.ok) {
      console.error("[WhatsApp] Send failed:", res.status, await res.text());
      return { status: "failed" };
    }

    return { status: "sent" };
  } catch (err) {
    console.error("[WhatsApp] Network error:", err);
    return { status: "failed" };
  }
}

export function composeBookingConfirmationMessage(params: {
  customerName: string;
  bookingCode: string;
  dateStr: string;
  startTimeLabel: string;
  servicesSummary: string;
  stylistName: string;
  totalPriceInr: number;
  manageUrl: string;
}): string {
  return [
    `Namaste ${params.customerName}! ✨`,
    `Your appointment at *Metro The Salon (Maninagar, Ahmedabad)* is confirmed.`,
    ``,
    `• Ref: *${params.bookingCode}*`,
    `• Date & Time: *${params.dateStr} at ${params.startTimeLabel} IST*`,
    `• Services: ${params.servicesSummary}`,
    `• Artist: ${params.stylistName}`,
    `• Est. Total: ₹${params.totalPriceInr.toLocaleString("en-IN")}`,
    ``,
    `📍 Metro House, 32, Pushpkunj Rd, Maninagar, Ahmedabad`,
    `Need to reschedule? ${params.manageUrl}`,
  ].join("\n");
}

export function composeReminderMessage(params: {
  customerName: string;
  bookingCode: string;
  hoursAhead: 24 | 2;
  dateStr: string;
  startTimeLabel: string;
  servicesSummary: string;
  manageUrl: string;
}): string {
  return [
    `Namaste ${params.customerName}! 🌿`,
    `Friendly reminder: your Metro The Salon session (${params.servicesSummary}) is in *${params.hoursAhead} hours* (${params.dateStr} at ${params.startTimeLabel} IST).`,
    `Ref: ${params.bookingCode}`,
    `Reschedule/Cancel: ${params.manageUrl}`,
  ].join("\n");
}

export function composePostVisitReviewMessage(params: {
  customerName: string;
  reviewUrl: string;
}): string {
  return [
    `Thank you for visiting *Metro The Salon*, ${params.customerName}! ✨`,
    `We hope you loved your experience at Metro House. A quick Google review helps our artists grow:`,
    params.reviewUrl,
  ].join("\n");
}
