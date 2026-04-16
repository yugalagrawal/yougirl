import cloudinary from "@/lib/cloudinary";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    const { folder } = z
      .object({ folder: z.string().default("products") })
      .parse(await request.json());

    const timestamp = Math.round(Date.now() / 1000);
    const uploadFolder = `yougirl/${folder}`;

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder: uploadFolder },
      process.env.CLOUDINARY_API_SECRET!
    );

    return Response.json({
      signature,
      timestamp,
      cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      folder: uploadFolder,
    });
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return Response.json({ error: "Failed to generate upload signature" }, { status: 500 });
  }
}
