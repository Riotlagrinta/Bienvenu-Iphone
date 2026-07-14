import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "bienvenu-iphone-local-secret-key-123456";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("session_token")?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    // Vérifier le JWT
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string;
      email: string;
      role: string;
    };

    if (!decoded || !decoded.userId) {
      return NextResponse.json({ user: null });
    }

    // Récupérer le profil en base
    const profile = await prisma.profile.findUnique({
      where: { id: decoded.userId },
    });

    if (!profile || !profile.isActive) {
      return NextResponse.json({ user: null });
    }

    // Créer un objet compatible avec le type User de Supabase pour éviter de casser le reste du code
    // (le frontend utilise useAuth qui expose `user: User | null`)
    const fakeSupabaseUser = {
      id: profile.id,
      email: profile.email || "",
      user_metadata: {
        fullName: profile.fullName,
        role: profile.role,
      },
      // Ajout du rôle directement sur l'objet si nécessaire pour simplification
      role: profile.role,
    };

    return NextResponse.json({ user: fakeSupabaseUser });
  } catch (error) {
    console.error("GET /api/auth/me failed:", error);
    return NextResponse.json({ user: null });
  }
}
