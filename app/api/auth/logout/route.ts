import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = NextResponse.json({ success: true });

    // Supprimer le cookie
    response.cookies.delete("session_token");

    return response;
  } catch (error: any) {
    console.error("Logout API failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
export async function GET() {
  // Supporter également GET pour des déconnexions rapides si nécessaire
  const response = NextResponse.redirect(new URL("/login", "http://localhost:3000"));
  response.cookies.delete("session_token");
  return response;
}
