import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

import { z } from "zod";

const tradeInSchema = z.object({
  deviceModel: z.string().trim().min(1, "Le modèle de l'appareil est requis").max(100),
  deviceColor: z.string().trim().max(50).optional().nullable(),
  deviceStorage: z.union([z.string(), z.number()]).transform(val => String(val)),
  deviceCondition: z.string().trim().max(50).optional().nullable(),
  deviceDescription: z.string().max(1000).optional().nullable(),
  photos: z.object({
    front: z.string().optional().nullable(),
    back: z.string().optional().nullable(),
  }).optional().nullable(),
});

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

export async function POST(request: Request) {
  try {
    // 1. Authentifier l'utilisateur
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Connexion requise pour proposer un échange" }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ error: "Session invalide ou expirée" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: decoded.userId },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profil utilisateur introuvable" }, { status: 404 });
    }

    // 2. Extraire et valider les données
    const rawBody = await request.json().catch(() => null);
    const parseResult = tradeInSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données de reprise invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { deviceModel, deviceColor, deviceStorage, deviceCondition, deviceDescription, photos } = parseResult.data;

    // Traduire la condition pour la base
    let conditionLabel = "Bon état";
    if (deviceCondition === "perfect") conditionLabel = "Comme neuf";
    if (deviceCondition === "good") conditionLabel = "Très bon état";
    if (deviceCondition === "scratched") conditionLabel = "État correct";
    if (deviceCondition === "broken") conditionLabel = "Écran brisé / HS";

    // 3. Créer la demande d'échange
    const tradeIn = await prisma.tradeInRequest.create({
      data: {
        profileId: profile.id,
        status: "SUBMITTED",
        clientDeviceBrand: "Apple", // Par défaut Apple sur ce site
        clientDeviceModel: `${deviceModel} (${deviceColor || "N/A"})`,
        clientDeviceStorage: `${deviceStorage} Go`,
        clientDeviceCondition: conditionLabel,
        clientDeviceNotes: deviceDescription || "",
        clientDeviceBatteryHealth: "N/A",
      },
    });

    // Optionnel : Si l'utilisateur a joint des photos, on pourrait les enregistrer
    // Mais dans ce schéma, il n'y a pas de table d'images pour TradeInRequest directement liée.
    // Nous pouvons stocker les mentions ou enregistrer un log dans AuditLog pour le prototype.
    if (photos && (photos.front || photos.back)) {
      await prisma.auditLog.create({
        data: {
          profileId: profile.id,
          action: "ATTACHED_PHOTOS",
          entityType: "TradeInRequest",
          entityId: tradeIn.id,
          metadata: {
            frontAttached: !!photos.front,
            backAttached: !!photos.back,
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      tradeInId: tradeIn.id,
    });
  } catch (error: any) {
    console.error("POST /api/trade-in failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
