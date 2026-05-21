"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useForm, useFieldArray} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import * as z from "zod";
import {createWorkshop, updateWorkshop} from "@/actions/workshop.action";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Button} from "@/components/ui/button";
import {Textarea} from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {Loader2, Save, ArrowLeft, Trash2, Plus} from "lucide-react";
import Link from "next/link";
import {toast} from "sonner";
import {format} from "date-fns";
import ImageUploadField from "@/components/uploads/ImageUploadField";

const activitySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().optional().or(z.literal("")),
  gallery_description: z.string().optional().or(z.literal("")),
  venue: z.string().optional().or(z.literal("")),
  university: z.string().optional().or(z.literal("")),
  banner_image: z
    .string()
    .url("Invalid image URL")
    .optional()
    .or(z.literal("")),
  status: z.enum(["upcoming", "ongoing", "past"]).default("past"),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  gallery_images: z
    .array(
      z.object({
        url: z.string().url(),
      }),
    )
    .default([]),
});

export default function ActivityForm({initialData = null, isEdit = false}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      gallery_description: initialData?.gallery_description || "",
      venue: initialData?.venue || "",
      university: initialData?.university || "",
      banner_image: initialData?.banner_image || "",
      status: initialData?.status || "past",
      start_date: initialData?.start_date
        ? format(new Date(initialData.start_date), "yyyy-MM-dd")
        : "",
      end_date: initialData?.end_date
        ? format(new Date(initialData.end_date), "yyyy-MM-dd")
        : "",
      gallery_images: initialData?.gallery_images?.map((url) => ({url})) || [
        {url: ""},
      ],
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: {errors},
  } = form;

  const {fields, append, remove} = useFieldArray({
    control,
    name: "gallery_images",
  });

  const onSubmit = async (data) => {
    setLoading(true);

    // Map `url` objects back to array of strings
    const payload = {
      ...data,
      gallery_images: data.gallery_images.map((img) => img.url).filter(Boolean),
      registration_open: false, // Default for activities
      accepts_speakers: false, // Default for activities
    };

    if (payload.start_date)
      payload.start_date = new Date(payload.start_date).toISOString();
    if (payload.end_date)
      payload.end_date = new Date(payload.end_date).toISOString();

    try {
      const res = isEdit
        ? await updateWorkshop(initialData._id, payload)
        : await createWorkshop(payload);

      if (res.success) {
        toast.success("Gallery updated successfully.");
        router.push("/admin/activities");
        router.refresh();
      } else {
        toast.error(res.message || "Operation failed.");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/activities">
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Manage Activity Gallery
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload gallery images for this past workshop.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-8 bg-[#090A0F] border border-white/5 p-6 rounded-xl shadow-sm"
      >
        <div className="space-y-4">
          <h3 className="font-semibold text-lg border-b border-white/5 pb-2">
            Activity Details for: {initialData?.title}
          </h3>

          <div className="hidden">
            <Input type="hidden" {...register("title")} />
            <Input type="hidden" {...register("description")} />
            <Input type="hidden" {...register("venue")} />
            <Input type="hidden" {...register("university")} />
            <Input type="hidden" {...register("banner_image")} />
            <Input type="hidden" {...register("status")} />
            <Input type="hidden" {...register("start_date")} />
            <Input type="hidden" {...register("end_date")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gallery_description">
              Full Gallery Description (Optional)
            </Label>
            <Textarea
              id="gallery_description"
              {...register("gallery_description")}
              rows={4}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h3 className="font-semibold text-lg">Gallery Images</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({url: ""})}
            >
              <Plus className="w-4 h-4 mr-2" /> Add Image
            </Button>
          </div>

          <div className="space-y-6">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="relative border border-white/10 rounded-xl p-4 bg-muted/10"
              >
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -top-3 -right-3 h-8 w-8 rounded-full"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
                <div className="space-y-2">
                  <Input
                    type="hidden"
                    {...register(`gallery_images.${index}.url`)}
                  />
                  <ImageUploadField
                    label={`Image ${index + 1}`}
                    folder="/activities/gallery"
                    initialPreviewUrl={watch(`gallery_images.${index}.url`)}
                    onUploaded={(res) =>
                      setValue(`gallery_images.${index}.url`, res.url)
                    }
                  />
                  {errors.gallery_images?.[index]?.url && (
                    <p className="text-red-500 text-xs">
                      {errors.gallery_images[index].url.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {fields.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-4">
                No gallery images added yet.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-white/5">
          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="w-full sm:w-auto min-w-[200px]"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            Save Gallery
          </Button>
        </div>
      </form>
    </div>
  );
}
