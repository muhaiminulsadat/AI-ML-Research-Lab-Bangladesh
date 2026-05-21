"use client";

import { useState } from "react";
import Image from "next/image";
import { Images, ZoomIn, LayoutGrid } from "lucide-react";
import { PhotoLightbox } from "./PhotoLightbox";

function HeroImage({ src, total, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(0)}
      className="group relative w-full aspect-[16/9] overflow-hidden rounded-2xl border border-border/50 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm"
      aria-label={`View photo 1 of ${total}`}
    >
      <Image
        src={src}
        alt="Photo 1"
        fill
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        sizes="100vw"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
        <div className="flex items-center gap-2.5 bg-black/55 backdrop-blur-md border border-white/15 rounded-full px-5 py-2.5 shadow-xl scale-90 group-hover:scale-100 transition-transform duration-300">
          <ZoomIn className="w-4 h-4 text-white" />
          <span className="text-white text-xs font-semibold">View Full Size</span>
        </div>
      </div>

      <div className="absolute bottom-3 right-4 text-[11px] font-semibold text-white/65 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1">
        1 / {total}
      </div>
    </button>
  );
}

function MasonryGrid({ images, startIndex, onOpen }) {
  return (
    <div
      className="columns-1 sm:columns-2 lg:columns-3 gap-3"
      style={{ columnFill: "balance" }}
    >
      {images.map((src, i) => {
        const globalIndex = startIndex + i;
        return (
          <button
            key={globalIndex}
            type="button"
            onClick={() => onOpen(globalIndex)}
            className="group relative block w-full mb-3 overflow-hidden rounded-xl border border-border/50 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary break-inside-avoid shadow-sm hover:shadow-md transition-shadow"
            aria-label={`View photo ${globalIndex + 1}`}
          >
            <div className="relative w-full">
              <Image
                src={src}
                alt={`Photo ${globalIndex + 1}`}
                width={800}
                height={600}
                className="w-full h-auto object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] block"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                loading={globalIndex < 6 ? "eager" : "lazy"}
              />
            </div>

            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 rounded-xl" />

            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
              <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-300 shadow-lg">
                <ZoomIn className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="absolute bottom-2 right-2 text-[10px] font-semibold text-white/80 bg-black/50 backdrop-blur-sm rounded-full px-2 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {globalIndex + 1}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function ActivityGalleryClient({ images, title }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  if (!images || images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center border border-border/50 rounded-2xl bg-card">
        <div className="w-16 h-16 rounded-2xl bg-muted/40 border border-border/50 flex items-center justify-center mb-5 shadow-sm">
          <Images className="w-7 h-7 text-muted-foreground/25" />
        </div>
        <p className="text-sm font-medium text-foreground mb-1">
          Gallery coming soon
        </p>
        <p className="text-xs text-muted-foreground max-w-xs">
          No gallery images have been uploaded for this event yet.
        </p>
      </div>
    );
  }

  const [heroImage, ...restImages] = images;

  return (
    <section className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-muted/40 border border-border/50 rounded-full pl-2.5 pr-4 py-1.5">
            <div className="w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
              <LayoutGrid className="w-3 h-3 text-primary" />
            </div>
            <span className="text-sm font-bold tracking-tight">
              Photo Gallery
            </span>
          </div>
        </div>
        <span className="text-xs text-muted-foreground font-semibold bg-muted/40 border border-border/50 rounded-full px-3.5 py-1.5">
          {images.length} {images.length === 1 ? "photo" : "photos"}
        </span>
      </div>

      <div className="space-y-3">
        <HeroImage
          src={heroImage}
          total={images.length}
          onOpen={setLightboxIndex}
        />

        {restImages.length > 0 && (
          <MasonryGrid
            images={restImages}
            startIndex={1}
            onOpen={setLightboxIndex}
          />
        )}
      </div>

      {lightboxIndex !== null && (
        <PhotoLightbox
          images={images}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex((i) => Math.max(0, i - 1))}
          onNext={() =>
            setLightboxIndex((i) => Math.min(images.length - 1, i + 1))
          }
          onJump={(i) => setLightboxIndex(i)}
        />
      )}
    </section>
  );
}
