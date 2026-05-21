import {NextResponse} from "next/server";
import crypto from "crypto";

export async function GET(request) {
  try {
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "";
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY || "";
    
    if (!privateKey || !publicKey) {
      throw new Error("Private or public key is missing");
    }

    const token = crypto.randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 60 * 30; // 30 minutes
    const signature = crypto
      .createHmac("sha1", privateKey)
      .update(token + String(expire))
      .digest("hex");

    return NextResponse.json({ token, expire, signature, publicKey });
  } catch (error) {
    console.error("ImageKit Auth Error:", error);
    return NextResponse.json(
      {message: "Failed to generate auth parameters"},
      {status: 500},
    );
  }
}
