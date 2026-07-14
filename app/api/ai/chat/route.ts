import { NextResponse } from "next/server";
import { getAIChatResponse } from "@/lib/ai/assistant-agent";
import { ChatMessage } from "@/lib/ai/groq";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages: ChatMessage[] = body.messages;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Format des messages invalide" }, { status: 400 });
    }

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
