import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import type { NextAuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { Resend } from "resend";

const getResend = () => new Resend(process.env.RESEND_API_KEY ?? "placeholder");

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  session: { strategy: "jwt" },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.password) return null;
        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;
        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
    EmailProvider({
      from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
      sendVerificationRequest: async ({ identifier: email, url }) => {
        await getResend().emails.send({
          from: process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev",
          to: email,
          subject: "Sign in to YouGirl",
          html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:32px;background:#FAF7F2;border-radius:12px;"><h2 style="color:#4A2942;">Sign in to YouGirl ✨</h2><p style="color:#8C7B6E;">Click below to sign in. Expires in 24 hours.</p><a href="${url}" style="display:inline-block;background:#4A2942;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0;">Sign In</a></div>`,
        });
      },
    }),
  ],
  pages: { signIn: "/login", verifyRequest: "/verify", error: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) session.user.id = token.id as string;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  events: {
    async createUser({ user }) {
      // When Google SSO creates a new user, retroactively link any prior guest orders
      if (user.email) {
        await prisma.order.updateMany({
          where: { customerEmail: user.email, userId: null },
          data: { userId: user.id },
        });
      }
    },
  },
};

import NextAuth from "next-auth";
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
