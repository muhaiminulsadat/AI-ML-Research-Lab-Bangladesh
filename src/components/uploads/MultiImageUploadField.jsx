"use client";

import {useEffect, useRef, useState} from "react";
import Image from "next/image";
import {upload} from "@imagekit/next";
import {
  Camera,
  Loader2,
  Plus,
  Trash2,
  Upload,
  UploadCloud,
  Images,
} from "lucide-react";
import {toast} from "react-hot-toast";

import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Progress} from "@/components/ui/progress";

export default function MultiImageUploadField({
  label = "Gallery Images",
  description = "Select multiple images to upload.",
  buttonText = "Select Images",
  value = [], // Array of URLs (strings)
  onChange, // function to receive updated array of URLs
  folder = "/",
  useUniqueFileName = true,
  disabled = false,
}) {
  const [selectedFiles, setSelectedFiles] = useState([]); // Array of { file, previewUrl }
  const [uploading, setUploading] = useState(false);
  const [progresses, setProgresses] = useState({}); // { index: progressValue }
  const fileInputRef = useRef(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      selectedFiles.forEach((f) => {
        if (f.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(f.previewUrl);
        }
      });
    };
  }, [selectedFiles]);

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const newSelected = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedFiles((prev) => [...prev, ...newSelected]);
    // Reset file input so same files can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveExisting = (indexToRemove) => {
    const newVal = [...value];
    newVal.splice(indexToRemove, 1);
    onChange?.(newVal);
  };

  const handleRemoveSelected = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
    setProgresses((prev) => {
      const newP = {...prev};
      delete newP[indexToRemove];
      return newP;
    });
  };

  const handleUploadAll = async () => {
    if (!selectedFiles.length) {
      toast.error("No unuploaded files selected.");
      return;
    }

    setUploading(true);
    setProgresses({});

    try {
      const uploadedUrls = [];

      // Upload all files concurrently
      const uploadPromises = selectedFiles.map(async (selected, index) => {
        // Fetch fresh auth tokens for each file to prevent token reuse errors
        const authResponse = await fetch("/api/imagekit-auth");
        let authData;
        if (
          authResponse.headers.get("content-type")?.includes("application/json")
        ) {
          authData = await authResponse.json();
        } else {
          throw new Error("Invalid response from auth endpoint");
        }

        if (!authResponse.ok) {
          throw new Error(authData.message || "Failed to authenticate");
        }

        const response = await upload({
          file: selected.file,
          fileName: selected.file.name,
          useUniqueFileName,
          token: authData.token,
          signature: authData.signature,
          expire: authData.expire,
          folder,
          publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "",
          urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "",
          onProgress: (event) => {
            const percent = Math.round((event.loaded / event.total) * 100);
            setProgresses((prev) => ({...prev, [index]: percent}));
          },
        });

        return response?.url ? `${response.url}?t=${Date.now()}` : null;
      });

      const results = await Promise.all(uploadPromises);
      const validUrls = results.filter(Boolean);

      toast.success(`Successfully uploaded ${validUrls.length} images.`);

      onChange?.([...(value || []), ...validUrls]);
      setSelectedFiles([]); // clear out selected files after upload
      setProgresses({});
    } catch (error) {
      console.error("Multi-upload error:", error);
      toast.error(error?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleChooseImages = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/5 bg-background p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Label className="flex items-center gap-2 text-lg font-semibold mb-1">
            <Images className="h-5 w-5" /> {label}
          </Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={handleChooseImages}
            disabled={disabled || uploading}
          >
            <Plus className="h-4 w-4" />
            {buttonText}
          </Button>
          {selectedFiles.length > 0 && (
            <Button
              type="button"
              className="gap-2"
              onClick={handleUploadAll}
              disabled={disabled || uploading}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )}
              Upload {selectedFiles.length} Selected
            </Button>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      {(value && value.length > 0) || selectedFiles.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-6">
          {/* Display Existing Uploaded Images */}
          {value?.map((url, index) => (
            <div
              key={`existing-${index}`}
              className="group relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-muted/10"
            >
              <Image
                src={url}
                alt={`Uploaded Image ${index + 1}`}
                fill
                className="object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  onClick={() => handleRemoveExisting(index)}
                  disabled={disabled || uploading}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {/* Display newly selected (not yet uploaded) images */}
          {selectedFiles.map((item, index) => (
            <div
              key={`selected-${index}`}
              className="relative aspect-square rounded-xl overflow-hidden border-2 border-dashed border-primary/50 bg-muted/5"
            >
              <Image
                src={item.previewUrl}
                alt={`Selected Image ${index + 1}`}
                fill
                className="object-cover opacity-60"
              />
              {uploading && progresses[index] !== undefined && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 p-4">
                  <span className="text-white text-xs font-medium mb-2">
                    {progresses[index]}%
                  </span>
                  <Progress
                    value={progresses[index]}
                    className="h-1.5 w-full"
                  />
                </div>
              )}
              {!uploading && (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-7 w-7 rounded-sm opacity-80 hover:opacity-100"
                  onClick={() => handleRemoveSelected(index)}
                  disabled={disabled || uploading}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-xl bg-muted/5 text-muted-foreground mt-4 gap-3">
          <Images className="h-10 w-10 opacity-20" />
          <p className="text-sm">
            No images in gallery. Select some to upload.
          </p>
        </div>
      )}
    </div>
  );
}
