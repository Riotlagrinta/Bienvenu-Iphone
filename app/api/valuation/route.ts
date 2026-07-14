import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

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

    const { deviceModel, batteryHealth, deviceStorage, deviceCondition, estimatedMin, estimatedMax, notes } = await request.json();

    if (!deviceModel || estimatedMin === undefined || estimatedMax === undefined) {
      return NextResponse.json({ error: "Modèle et valeurs d'estimation requis" }, { status: 400 });
    }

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
