import { NextResponse } from "next/server";
import { analyzeDeviceTradeIn } from "@/lib/ai/valuation-agent";

import { z } from "zod";

const aiValuationSchema = z.object({
  model: z.string().trim().min(1, "Modèle requis").max(100),
  storage: z.union([z.string(), z.number()]).optional().nullable(),
  batteryHealth: z.union([z.string(), z.number()]).optional().nullable(),
  condition: z.string().optional().nullable(),
  declaredFaults: z.array(z.string()).optional().nullable(),
  customFaultNotes: z.string().max(500).optional().nullable(),
  calculatedPrice: z.number().nonnegative(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parseResult = aiValuationSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données d'analyse invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { model, storage, batteryHealth, condition, declaredFaults, customFaultNotes, calculatedPrice } = parseResult.data;

    const analysis = await analyzeDeviceTradeIn({
      model,
      storage: String(storage || "128"),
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
