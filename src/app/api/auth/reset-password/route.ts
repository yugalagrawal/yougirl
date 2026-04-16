import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

export async function POST(req: NextRequest) {
  try {
    const { token, password } = z.object({ token: z.string(), password: z.string().min(8) }).parse(await req.json());
    const user = await prisma.user.findUnique({ where: { resetToken: token } });
    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < new Date())
      return NextResponse.json({ error: "Invalid or expired link" }, { status: 400 });
    await prisma.user.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(password, 12), resetToken: null, resetTokenExpiry: null },
    });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
