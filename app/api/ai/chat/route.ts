import { NextResponse } from "next/server";
import { getAIChatResponse } from "@/lib/ai/assistant-agent";
import { ChatMessage } from "@/lib/ai/groq";

import { z } from "zod";

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant", "system"]),
      content: z.string().min(1).max(2000),
    })
  ).min(1, "Au moins un message est requis"),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parseResult = chatSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Format de requête chat invalide", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const messages = parseResult.data.messages as ChatMessage[];

    const reply = await getAIChatResponse(messages);
    return NextResponse.json({ success: true, reply });
  } catch (error: any) {
    console.error("POST /api/ai/chat failed:", error);
    return NextResponse.json(
      { error: "Échec de traitement du chat IA" },
      { status: 500 }
    );
  }
}
