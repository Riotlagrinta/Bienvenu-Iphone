import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

import { z } from "zod";

const reservationSchema = z.object({
  productId: z.string().trim().min(1, "L'identifiant du produit est requis"),
});

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

export async function POST(request: Request) {
  try {
    // 1. Authentifier l'utilisateur
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Connexion requise pour réserver un article" }, { status: 401 });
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

    // 2. Extraire et valider le produit
    const rawBody = await request.json().catch(() => null);
    const parseResult = reservationSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Réservation invalide", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { productId } = parseResult.data;

    // 3. Vérifier le produit et ses stocks
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
    }

    if (product.stockQuantity <= 0) {
      return NextResponse.json({ error: "Ce produit n'est plus en stock et ne peut être réservé" }, { status: 400 });
    }

    // Expiration à +24 heures
    const reservedUntil = new Date();
    reservedUntil.setHours(reservedUntil.getHours() + 24);

    // 4. Lancer une transaction Prisma pour réserver
    const reservation = await prisma.$transaction(async (tx) => {
      const createdRes = await tx.reservation.create({
        data: {
          profileId: profile.id,
          productId: product.id,
          status: "PENDING",
          reservedUntil,
        },
      });

      // Réduire le stock de 1
      await tx.product.update({
        where: { id: product.id },
        data: {
          stockQuantity: product.stockQuantity - 1,
          status: product.stockQuantity - 1 > 0 ? "ACTIVE" : "OUT_OF_STOCK",
        },
      });

      return createdRes;
    });

    return NextResponse.json({
      success: true,
      reservationId: reservation.id,
      reservedUntil: reservation.reservedUntil,
    });
  } catch (error: any) {
    console.error("POST /api/reservations failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
