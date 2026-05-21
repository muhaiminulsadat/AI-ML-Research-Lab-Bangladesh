"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PREVIEW_THUMB_COUNT = 4;

function PreviewImage({ src, alt, className, sizes, priority }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border/50 bg-muted/20",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes={sizes}
        priority={priority}
      />
      <div className="absolute inset-0 bg-linear-to-t from-background/35 via-transparent to-transparent" />
    </div>
  );
}

export function ActivityPreviewGallery({ images, title, slug }) {
  const [expanded, setExpanded] = useState(false);

  const hero = images[0];
  const thumbs = images.slice(1);
  const previewThumbs = thumbs.slice(0, PREVIEW_THUMB_COUNT);
  const extraThumbs = thumbs.slice(PREVIEW_THUMB_COUNT);
  const hasMore = extraThumbs.length > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-3">
        {hero && (
          <motion.div
            layout
            className="relative col-span-2 row-span-2 aspect-4/3 md:aspect-auto md:min-h-[280px]"
          >
            <PreviewImage
              src={hero}
              alt={`${title} — cover`}
              className="h-full min-h-[200px] md:min-h-[280px]"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </motion.div>
        )}

        {previewThumbs.map((src, index) => (
          <motion.div
            key={`thumb-${index}`}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
            className="relative aspect-4/3"
          >
            <PreviewImage
              src={src}
              alt={`${title} — photo ${index + 2}`}
              className="h-full"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {expanded && extraThumbs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 md:gap-3 pt-1">
              {extraThumbs.map((src, index) => (
                <motion.div
                  key={`extra-${index}`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  className="relative aspect-4/3"
                >
                  <PreviewImage
                    src={src}
                    alt={`${title} — photo ${index + PREVIEW_THUMB_COUNT + 2}`}
                    className="h-full"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {hasMore && !expanded && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setExpanded(true)}
              className="rounded-full border-border/60 bg-card/80 gap-1.5"
            >
              <Images className="h-3.5 w-3.5" />
              Show {extraThumbs.length} more
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          )}
          {hasMore && expanded && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(false)}
              className="rounded-full text-muted-foreground"
            >
              Show less
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <Button asChild size="sm" className="rounded-full gap-1.5">
            <Link href={`/activity/${slug}`}>
              View full gallery
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-border/60 bg-card/80"
          >
            <Link href="/activity">All events</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
