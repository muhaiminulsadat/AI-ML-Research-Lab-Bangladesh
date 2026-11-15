"use client";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/profile";
import { uploadToImageKit } from "@/lib/imagekitUpload";

type AvatarUploaderProps = {
  imageUrl: string;
  name: string;
  folder: string;
  fileName: string;
  disabled?: boolean;
  onUploaded: (url: string) => Promise<void> | void;
};

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function AvatarUploader({ imageUrl, name, folder, fileName, disabled, onUploaded }: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const uploading = progress !== null;

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file");
      return;
    }
    setPreview(URL.createObjectURL(file));
    setProgress(0);
    try {
      const response = await uploadToImageKit({ file, folder, fileName, useUniqueFileName: false, onProgress: setProgress });
      if (!response?.url) throw new Error("Upload returned no URL");
      await onUploaded(response.url);
      setPreview(null);
    } catch (error) {
      console.error("Avatar upload failed:", error);
      toast.error(error instanceof Error ? error.message : "Upload failed");
      setPreview(null);
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="relative size-28 shrink-0">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        aria-label="Change profile photo"
        className="group relative size-28 rounded-full outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] disabled:cursor-progress"
      >
        <Avatar className="size-28 shadow-lg ring-4 ring-popover">
          <AvatarImage src={preview ?? (imageUrl || undefined)} alt={name} className={cn("object-cover transition-opacity", uploading && "opacity-60")} />
          <AvatarFallback className="bg-muted text-2xl font-semibold">{getInitials(name)}</AvatarFallback>
        </Avatar>
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-foreground/0 text-background opacity-0 transition-all group-hover:bg-foreground/40 group-hover:opacity-100 group-disabled:opacity-0">
          <Camera className="size-6" />
        </span>
      </button>

      {uploading && (
        <svg aria-hidden viewBox="0 0 112 112" className="pointer-events-none absolute inset-0 -rotate-90 text-primary">
          <circle
            cx="56"
            cy="56"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress / 100)}
            className="transition-[stroke-dashoffset] duration-300"
          />
        </svg>
      )}

      <span className="absolute right-0.5 bottom-0.5 flex size-8 items-center justify-center rounded-full border-2 border-popover bg-primary text-primary-foreground shadow-sm">
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
      </span>

      {uploading && (
        <span role="status" className="sr-only">
          Uploading {progress}%
        </span>
      )}

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} data-testid="avatar-input" />
    </div>
  );
}
