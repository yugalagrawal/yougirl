import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.email === process.env.ADMIN_EMAIL;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let attempt = 0;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return slug;
    attempt++;
    slug = `${base}-${attempt}`;
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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

  if (!name || !tagline || !description || !howToUse || price == null || !categoryId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const slug = await uniqueSlug(generateSlug(name));

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      tagline,
      description,
      howToUse,
      price,
      compareAtPrice: compareAtPrice ?? null,
      stock: stock ?? 100,
      categoryId,
      isActive: isActive ?? true,
      isFeatured: isFeatured ?? false,
      hydratingScore: hydratingScore ?? 0,
      antiAgingScore: antiAgingScore ?? 0,
      brighteningScore: brighteningScore ?? 0,
      acneScore: acneScore ?? 0,
      darkSpotScore: darkSpotScore ?? 0,
      sensitivityScore: sensitivityScore ?? 0,
      hasFragrance: hasFragrance ?? false,
      hasRetinol: hasRetinol ?? false,
      hasNutOils: hasNutOils ?? false,
      hasAcids: hasAcids ?? false,
      ...(imagePublicId
        ? {
            images: {
              create: {
                cloudinaryId: imagePublicId,
                url: `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${imagePublicId}`,
                isPrimary: true,
                sortOrder: 0,
              },
            },
          }
        : {}),
    },
    include: { images: true },
  });

  return NextResponse.json(product, { status: 201 });
}
