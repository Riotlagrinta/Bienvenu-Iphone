import { NextResponse } from "next/server";
import { analyzeDeviceTradeIn } from "@/lib/ai/valuation-agent";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { model, storage, batteryHealth, condition, declaredFaults, customFaultNotes, calculatedPrice } = body;

    if (!model || calculatedPrice === undefined) {
      return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });
    }

    const analysis = await analyzeDeviceTradeIn({
      model,
      storage: storage || "128",
      batteryHealth: Number(batteryHealth) || 85,
      condition: condition || "good",
      declaredFaults: Array.isArray(declaredFaults) ? declaredFaults : [],
      customFaultNotes: customFaultNotes || "",
      calculatedPrice: Number(calculatedPrice),
    });

    return NextResponse.json({ success: true, analysis });
  } catch (error: any) {
    console.error("POST /api/ai/valuation failed:", error);
    return NextResponse.json({ error: error.message || "Erreur interne" }, { status: 500 });
  }
}
