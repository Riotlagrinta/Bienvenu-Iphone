import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

import { z } from "zod";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100),
  email: z.string().trim().email("Adresse email invalide").max(255),
  phone: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères").max(100),
  role: z.enum(["CUSTOMER", "SELLER", "ADMIN"]).optional(),
});

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parseResult = registerSchema.safeParse(rawBody);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Données d'inscription invalides", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { fullName, email, phone, password, role } = parseResult.data;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.profile.findFirst({
      where: {
        OR: [
          { email: email.toLowerCase().trim() },
          phone ? { phone: phone.trim() } : {},
        ].filter((cond) => Object.keys(cond).length > 0),
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Un utilisateur avec cet e-mail ou ce numéro de téléphone existe déjà" },
        { status: 400 }
      );
    }

    // Hacher le mot de passe via crypto natif
    const passwordHash = hashPassword(password);

    // Déterminer le rôle (par défaut CUSTOMER)
    const userRole = role === "ADMIN" || role === "SELLER" ? role : "CUSTOMER";

    // Créer le profil local
    // authUserId est requis et unique. En local, nous utilisons un identifiant temporaire similaire à l'ID local.
    const tempAuthId = `local-auth-${Math.random().toString(36).substr(2, 9)}`;

    const profile = await prisma.profile.create({
      data: {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: userRole,
        authUserId: tempAuthId,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        role: profile.role,
      },
    });
  } catch (error: any) {
    console.error("Register API failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
