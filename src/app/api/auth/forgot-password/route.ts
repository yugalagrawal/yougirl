import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getResend, FROM_EMAIL } from "@/lib/resend";
import { randomBytes } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ ok: true }); // prevent enumeration
    const token = randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { email },
      data: { resetToken: token, resetTokenExpiry: new Date(Date.now() + 3600000) },
    });
    const url = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;
    await getResend().emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Reset your YouGirl password",
      html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:32px;background:#FAF7F2;border-radius:12px;"><h2 style="color:#4A2942;">Reset your password</h2><p style="color:#8C7B6E;">This link expires in 1 hour.</p><a href="${url}" style="display:inline-block;background:#4A2942;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">Reset Password</a></div>`,
    });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
