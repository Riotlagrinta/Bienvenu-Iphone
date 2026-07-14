import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Veuillez fournir un e-mail et un mot de passe" },
        { status: 400 }
      );
    }

    // Trouver l'utilisateur par email
    let profile = await prisma.profile.findFirst({
      where: { email: email.toLowerCase().trim() },
    });

    // Création automatique de l'admin par défaut s'il n'existe pas encore en base
    if (!profile && email.toLowerCase().trim() === "admin@bienvenu.tg") {
      profile = await prisma.profile.create({
        data: {
          fullName: "Administrateur Bienvenu",
          email: "admin@bienvenu.tg",
          passwordHash: hashPassword("AdminPass123!"),
          role: "ADMIN",
          authUserId: "local-auth-admin-default",
          isActive: true,
        },
      });
    }

    if (!profile || !profile.passwordHash) {
      return NextResponse.json(
        { error: "Identifiants incorrects ou compte non configuré localement" },
        { status: 400 }
      );
    }

    // Vérifier le mot de passe
    const passwordMatch = hashPassword(password) === profile.passwordHash;
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Identifiants incorrects" },
        { status: 400 }
      );
    }

    if (!profile.isActive) {
      return NextResponse.json(
        { error: "Ce compte est désactivé" },
        { status: 403 }
      );
    }

    // Signer le jeton de session JWT
    const token = jwt.sign(
      {
        userId: profile.id,
        email: profile.email,
        role: profile.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Préparer la réponse
    const response = NextResponse.json({
      success: true,
      user: {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        role: profile.role,
      },
    });

    // Enregistrer le cookie HTTP-only
    response.cookies.set("session_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 jours
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login API failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
