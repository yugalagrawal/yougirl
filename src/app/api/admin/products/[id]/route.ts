import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.email === process.env.ADMIN_EMAIL;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();

  const {
    name,
    tagline,
    description,
    howToUse,
    price,
    compareAtPrice,
    stock,
    categoryId,
    isActive,
    isFeatured,
    hydratingScore,
    antiAgingScore,
    brighteningScore,
    acneScore,
    darkSpotScore,
    sensitivityScore,
    hasFragrance,
    hasRetinol,
    hasNutOils,
    hasAcids,
    imagePublicId,
  } = body;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(tagline !== undefined && { tagline }),
      ...(description !== undefined && { description }),
      ...(howToUse !== undefined && { howToUse }),
      ...(price !== undefined && { price }),
      ...(compareAtPrice !== undefined && { compareAtPrice }),
      ...(stock !== undefined && { stock }),
      ...(categoryId !== undefined && { categoryId }),
      ...(isActive !== undefined && { isActive }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(hydratingScore !== undefined && { hydratingScore }),
      ...(antiAgingScore !== undefined && { antiAgingScore }),
      ...(brighteningScore !== undefined && { brighteningScore }),
      ...(acneScore !== undefined && { acneScore }),
      ...(darkSpotScore !== undefined && { darkSpotScore }),
      ...(sensitivityScore !== undefined && { sensitivityScore }),
      ...(hasFragrance !== undefined && { hasFragrance }),
      ...(hasRetinol !== undefined && { hasRetinol }),
      ...(hasNutOils !== undefined && { hasNutOils }),
      ...(hasAcids !== undefined && { hasAcids }),
    },
  });

  // Handle image update
  if (imagePublicId !== undefined) {
    if (imagePublicId) {
      // Upsert primary image
      const existing = await prisma.productImage.findFirst({
        where: { productId: id, isPrimary: true },
      });

      if (existing) {
        await prisma.productImage.update({
          where: { id: existing.id },
          data: {
            cloudinaryId: imagePublicId,
            url: `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${imagePublicId}`,
          },
        });
      } else {
        await prisma.productImage.create({
          data: {
            productId: id,
            cloudinaryId: imagePublicId,
            url: `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${imagePublicId}`,
            isPrimary: true,
            sortOrder: 0,
          },
        });
      }
    }
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Cascades handle images, ingredients, skinTypes, skinConcerns via Prisma schema
  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
