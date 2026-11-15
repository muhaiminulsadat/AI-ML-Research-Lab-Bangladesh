import { upload } from "@imagekit/next";

type UploadOptions = {
  file: File;
  folder?: string;
  fileName?: string;
  useUniqueFileName?: boolean;
  onProgress?: (percent: number) => void;
};

type AuthPayload = {
  token?: string;
  signature?: string;
  expire?: number;
  message?: string;
};

export async function uploadToImageKit({
  file,
  folder = "/",
  fileName,
  useUniqueFileName = true,
  onProgress,
}: UploadOptions) {
  const authResponse = await fetch("/api/imagekit-auth");
  if (!authResponse.headers.get("content-type")?.includes("application/json")) {
    const text = await authResponse.text();
    console.error("Auth Response was not JSON:", text.substring(0, 100));
    throw new Error("Invalid response from auth endpoint");
  }

  const authData: AuthPayload = await authResponse.json();
  if (!authResponse.ok || !authData.token || !authData.signature || !authData.expire) {
    throw new Error(authData.message || "Failed to authenticate");
  }

  const response = await upload({
    file,
    fileName: fileName || file.name,
    useUniqueFileName,
    token: authData.token,
    signature: authData.signature,
    expire: authData.expire,
    folder,
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "",
    onProgress: (event) => {
      if (event.total) onProgress?.(Math.round((event.loaded / event.total) * 100));
    },
  });

  if (response?.url) response.url = `${response.url}?t=${Date.now()}`;
  return response;
}
