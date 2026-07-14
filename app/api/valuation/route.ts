import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

import { z } from "zod";

const valuationSchema = z.object({
  deviceModel: z.string().trim().min(1, "Modèle d'appareil requis").max(100),
  batteryHealth: z.union([z.string(), z.number()]).optional().nullable(),
  deviceStorage: z.union([z.string(), z.number()]).optional().nullable(),
  deviceCondition: z.string().trim().max(100).optional().nullable(),
  estimatedMin: z.number().nonnegative(),
  estimatedMax: z.number().nonnegative(),
  notes: z.string().max(500).optional().nullable(),
});

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

export async function POST(request: Request) {
  try {
    // Tenter d'identifier l'utilisateur connecté (optionnel)
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;

    let profileId: string | null = null;
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        profileId = decoded.userId;
      } catch (err) {
        // Ignorer l'erreur pour autoriser les estimations anonymes
      }
    }

    const rawBody = await request.json().catch(() => null);
    const parseResult = valuationSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données d'estimation invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { deviceModel, batteryHealth, deviceStorage, deviceCondition, estimatedMin, estimatedMax, notes } = parseResult.data;

    // Créer le rapport d'estimation
    const report = await prisma.valuationReport.create({
      data: {
        profileId,
        deviceBrand: "Apple",
        deviceModel,
        deviceStorage: deviceStorage ? `${deviceStorage} Go` : "N/A",
        deviceCondition: deviceCondition || "Bon état",
        batteryHealth: batteryHealth ? `${batteryHealth}%` : "N/A",
        estimatedMin,
        estimatedMax,
        method: "RULE_BASED",
        notes: notes || "Estimation générée en ligne",
      },
    });

    return NextResponse.json({
      success: true,
      reportId: report.id,
    });
  } catch (error: any) {
    console.error("POST /api/valuation failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
