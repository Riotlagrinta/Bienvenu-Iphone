import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

import { z } from "zod";

const orderItemSchema = z.object({
  product: z.object({
    id: z.string().min(1),
    title: z.string().optional(),
  }),
  quantity: z.number().int().min(1).max(100),
});

const createOrderSchema = z.object({
  firstName: z.string().trim().min(1, "Prénom requis").max(100),
  lastName: z.string().trim().min(1, "Nom requis").max(100),
  phone: z.string().trim().min(5, "Numéro de téléphone invalide").max(30),
  city: z.string().trim().min(1).max(100).optional().default("Lomé"),
  address: z.string().trim().min(1, "Adresse requise").max(255),
  paymentMethod: z.string().optional(),
  mobileNumber: z.string().trim().max(30).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  items: z.array(orderItemSchema).min(1, "Le panier ne peut pas être vide"),
});

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

export async function POST(request: Request) {
  try {
    // 1. Authentifier l'utilisateur
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Connexion requise pour passer commande" }, { status: 401 });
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

    // 2. Extraire et valider les données de la requête
    const rawBody = await request.json().catch(() => null);
    const parseResult = createOrderSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données de commande invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { firstName, lastName, phone, city, address, paymentMethod, mobileNumber, notes, items } = parseResult.data;

    const orderItemsToCreate: {
      productId: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];
    const stockUpdates: {
      id: string;
      newQty: number;
    }[] = [];

    let subtotal = 0;

    for (const item of items) {
      const dbProduct = await prisma.product.findUnique({
        where: { id: item.product.id },
      });

      if (!dbProduct) {
        return NextResponse.json({ error: `Le produit "${item.product.title}" est introuvable` }, { status: 404 });
      }

      if (dbProduct.stockQuantity < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuffisant pour "${dbProduct.title}" (${dbProduct.stockQuantity} restants)` },
          { status: 400 }
        );
      }

      const unitPrice = Number(dbProduct.salePrice);
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItemsToCreate.push({
        productId: dbProduct.id,
        productName: dbProduct.title,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });

      stockUpdates.push({
        id: dbProduct.id,
        newQty: dbProduct.stockQuantity - item.quantity,
      });
    }

    const deliveryFee = 2000; // Frais fixes en local
    const totalAmount = subtotal + deliveryFee;
    const orderRef = `BIV-${Date.now().toString(36).toUpperCase()}`;

    // 4. Exécuter la commande dans une transaction Prisma
    const order = await prisma.$transaction(async (tx) => {
      // a. Créer la commande
      const createdOrder = await tx.order.create({
        data: {
          orderNumber: orderRef,
          profileId: profile.id,
          status: "PENDING",
          paymentStatus: "PENDING",
          fulfillmentStatus: "PENDING",
          subtotal,
          deliveryFee,
          totalAmount,
          currency: "XOF",
          customerName: `${firstName} ${lastName}`,
          customerPhone: phone,
          deliveryAddress: `${address}, ${city}`,
          notes,
          items: {
            create: orderItemsToCreate,
          },
        },
      });

      // b. Mettre à jour les stocks de chaque produit
      for (const update of stockUpdates) {
        await tx.product.update({
          where: { id: update.id },
          data: {
            stockQuantity: update.newQty,
            status: update.newQty > 0 ? "ACTIVE" : "OUT_OF_STOCK",
          },
        });
      }

      return createdOrder;
    });

    return NextResponse.json({
      success: true,
      orderRef: order.orderNumber,
      totalAmount: order.totalAmount,
    });
  } catch (error: any) {
    console.error("POST /api/orders failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
