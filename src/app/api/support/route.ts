import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getResend, FROM_EMAIL } from "@/lib/resend";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const schema = z.object({
  issueType: z.enum(["DAMAGED_PRODUCT","EXPIRED_PRODUCT","WRONG_ITEM","MISSING_ITEM","OTHER"]),
  orderNumber: z.string().optional(),
  description: z.string().min(10),
  phone: z.string().optional(),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = schema.parse(await req.json());
    const ticketNumber = `YG-HELP-${Date.now().toString(36).toUpperCase()}`;
    await prisma.supportTicket.create({
      data: {
        ticketNumber,
        userId: session?.user?.id ?? null,
        orderNumber: body.orderNumber,
        issueType: body.issueType as never,
        description: body.description,
        phone: body.phone,
        email: body.email,
      },
    });
    await getResend().emails.send({
      from: FROM_EMAIL,
      to: body.email,
      subject: `We've received your request — ${ticketNumber}`,
      html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:32px;background:#FAF7F2;border-radius:12px;"><h2 style="color:#4A2942;">We're on it! 💕</h2><p style="color:#8C7B6E;">Ticket: <strong>${ticketNumber}</strong></p><p style="color:#8C7B6E;">Our team will connect with you within 24–48 hours.</p>${body.phone ? `<p style="color:#8C7B6E;">We'll call you at: <strong>${body.phone}</strong></p>` : ""}<p style="color:#4A2942;font-weight:600;">— The YouGirl Team 🌿</p></div>`,
    });
    return NextResponse.json({ ok: true, ticketNumber });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
