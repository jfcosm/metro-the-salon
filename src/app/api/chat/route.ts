import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateConciergeReply } from "@/lib/integrations/gemini";

const chatSchema = z.object({
  locale: z.enum(["en", "gu", "hi", "es"]).default("en"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1200),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid chat message payload" },
        { status: 400 }
      );
    }

    const result = await generateConciergeReply({
      messages: parsed.data.messages,
      locale: parsed.data.locale,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("[API /chat POST]", err);
    return NextResponse.json(
      { error: "Concierge is temporarily unavailable" },
      { status: 500 }
    );
  }
}
