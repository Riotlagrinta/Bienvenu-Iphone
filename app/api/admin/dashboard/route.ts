import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

// Fonction d'authentification admin/vendeur
async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
    if (decoded.role === "ADMIN" || decoded.role === "SELLER") {
      return decoded.userId;
    }
  } catch (err) {
    return null;
  }
  return null;
}

export async function GET() {
  try {
    const authId = await checkAdminAuth();
    if (!authId) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 });
    }

    // Récupérer toutes les commandes avec leurs éléments
    const orders = await prisma.order.findMany({
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Récupérer toutes les demandes d'échange
    const tradeIns = await prisma.tradeInRequest.findMany({
      include: {
        offer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Récupérer tous les rapports d'estimation
    const valuations = await prisma.valuationReport.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // Récupérer toutes les réservations
    const reservations = await prisma.reservation.findMany({
      include: {
        product: true,
        profile: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Récupérer tous les profils utilisateurs
    const profiles = await prisma.profile.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // Formater les décimaux en nombres
    const serializedOrders = orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      deliveryFee: Number(o.deliveryFee),
      discountAmount: Number(o.discountAmount),
      totalAmount: Number(o.totalAmount),
      items: o.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        totalPrice: Number(item.totalPrice),
      })),
    }));

    const serializedValuations = valuations.map((v) => ({
      ...v,
      estimatedMin: Number(v.estimatedMin),
      estimatedMax: Number(v.estimatedMax),
    }));

    const serializedReservations = reservations.map((r) => ({
      ...r,
      product: {
        ...r.product,
        salePrice: Number(r.product.salePrice),
        basePrice: Number(r.product.basePrice),
      },
    }));

    return NextResponse.json({
      orders: serializedOrders,
      tradeIns,
      valuations: serializedValuations,
      reservations: serializedReservations,
      profiles,
    });
  } catch (error: any) {
    console.error("GET /api/admin/dashboard failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { z } from "zod";

const adminDashboardPatchSchema = z.object({
  orderId: z.string().optional(),
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
  fulfillmentStatus: z.string().optional(),
  reservationId: z.string().optional(),
  reservationStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "EXPIRED", "COMPLETED"]).optional(),
  tradeInId: z.string().optional(),
  tradeInStatus: z.enum(["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "CLOSED"]).optional(),
  finalPrice: z.number().nonnegative().optional(),
  profileId: z.string().optional(),
  profileRole: z.enum(["CUSTOMER", "SELLER", "ADMIN"]).optional(),
  profileIsActive: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const authId = await checkAdminAuth();
    if (!authId) {
      return NextResponse.json({ error: "Accès non autorisé" }, { status: 403 });
    }

    const rawBody = await request.json().catch(() => null);
    const parseResult = adminDashboardPatchSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données d'administration invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { 
      orderId, 
      status, 
      paymentStatus, 
      fulfillmentStatus, 
      reservationId, 
      reservationStatus, 
      tradeInId, 
      tradeInStatus,
      finalPrice,
      profileId,
      profileRole,
      profileIsActive
    } = parseResult.data;

    // A. Mise à jour d'une commande
    if (orderId) {
      const updatedData: any = {};
      if (status) updatedData.status = status;
      if (paymentStatus) updatedData.paymentStatus = paymentStatus;
      if (fulfillmentStatus) updatedData.fulfillmentStatus = fulfillmentStatus;

      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: updatedData,
      });

      return NextResponse.json({ success: true, order: updatedOrder });
    }

    // B. Mise à jour d'une réservation
    if (reservationId && reservationStatus) {
      const currentRes = await prisma.reservation.findUnique({
        where: { id: reservationId },
      });

      if (!currentRes) {
        return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });
      }

      // Si on annule la réservation (et qu'elle n'était pas déjà annulée), on ré-incrémente le stock
      const shouldRestoreStock = reservationStatus === "REJECTED" && currentRes.status !== "REJECTED";

      const updatedRes = await prisma.$transaction(async (tx) => {
        const res = await tx.reservation.update({
          where: { id: reservationId },
          data: { status: reservationStatus as any },
        });

        if (shouldRestoreStock) {
          const product = await tx.product.findUnique({
            where: { id: currentRes.productId },
          });
          if (product) {
            await tx.product.update({
              where: { id: currentRes.productId },
              data: {
                stockQuantity: product.stockQuantity + 1,
                status: "ACTIVE",
              },
            });
          }
        }

        return res;
      });

      return NextResponse.json({ success: true, reservation: updatedRes });
    }

    // C. Mise à jour d'un échange (Trade-in)
    if (tradeInId && tradeInStatus) {
      const updatedTrade = await prisma.$transaction(async (tx) => {
        const trade = await tx.tradeInRequest.update({
          where: { id: tradeInId },
          data: { status: tradeInStatus as any },
        });

        // Si le statut est APPROVED et qu'un prix final est fourni, on crée ou met à jour l'offre
        if (tradeInStatus === "APPROVED" && finalPrice !== undefined) {
          await tx.tradeInOffer.upsert({
            where: { tradeInRequestId: tradeInId },
            update: {
              offeredCashAmount: finalPrice,
              status: "ACCEPTED",
            },
            create: {
              tradeInRequestId: tradeInId,
              offeredCashAmount: finalPrice,
              status: "ACCEPTED",
            },
          });
        }

        return trade;
      });

      return NextResponse.json({ success: true, tradeIn: updatedTrade });
    }

    // D. Mise à jour d'un profil client
    if (profileId) {
      const updatedData: any = {};
      if (profileRole) updatedData.role = profileRole;
      if (profileIsActive !== undefined) updatedData.isActive = profileIsActive;

      const updatedProfile = await prisma.profile.update({
        where: { id: profileId },
        data: updatedData,
      });

      return NextResponse.json({ success: true, profile: updatedProfile });
    }

    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  } catch (error: any) {
    console.error("PATCH /api/admin/dashboard failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
