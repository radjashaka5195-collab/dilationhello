import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    // Auto-provision default admin from env if admin_users table is still empty
    if (!user) {
      const totalAdmins = await prisma.adminUser.count();
      const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD || "";

      if (
        totalAdmins === 0 &&
        envEmail &&
        envPassword &&
        normalizedEmail === envEmail &&
        password === envPassword
      ) {
        user = await prisma.adminUser.create({
          data: {
            email: envEmail,
            password_hash: hashPassword(envPassword),
          },
        });
      }
    }

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Invalid login credentials" },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.email);
    const response = NextResponse.json({ ok: true, email: user.email });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Gagal melakukan login. Pastikan database terhubung." },
      { status: 500 }
    );
  }
}
