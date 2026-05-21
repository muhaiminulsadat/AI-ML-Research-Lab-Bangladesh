"use client";

import {useEffect, useCallback, useRef} from "react";
import Image from "next/image";
import {X, ChevronLeft, ChevronRight, Images} from "lucide-react";

export function PhotoLightbox({images, activeIndex, onClose, onPrev, onNext, onJump}) {
  const stripRef = useRef(null);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    },
    [onClose, onPrev, onNext],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  useEffect(() => {
    if (!stripRef.current) return;
    const thumb = stripRef.current.children[activeIndex];
    if (thumb) {
      thumb.scrollIntoView({behavior: "smooth", inline: "center", block: "nearest"});
    }
  }, [activeIndex]);

  if (activeIndex === null || activeIndex === undefined) return null;

  const total = images.length;
  const src = images[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col bg-black/98 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
    >
      <div className="flex items-center justify-between px-4 md:px-6 py-3 shrink-0 bg-black/60 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-white/40">
            <Images className="w-3.5 h-3.5" />
          </div>
          <span className="text-white/60 text-xs font-medium tabular-nums">
            {activeIndex + 1}
            <span className="text-white/30 mx-1">/</span>
            {total}
          </span>
        </div>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/25 flex items-center justify-center transition-all duration-200 hover:scale-105"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>

      <div className="flex-1 relative flex items-center justify-center min-h-0">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
          className="absolute left-2 md:left-5 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/25 flex items-center justify-center transition-all duration-200 hover:scale-105 disabled:opacity-15 disabled:pointer-events-none shrink-0"
          aria-label="Previous"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        <div
          className="absolute inset-0 mx-14 md:mx-20 flex items-center justify-center cursor-zoom-out"
          onClick={onClose}
        >
          <div
            className="relative w-full h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={src}
              src={src}
              alt={`Photo ${activeIndex + 1} of ${total}`}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 90vw"
              priority
            />
          </div>
        </div>

        <button
          onClick={onNext}
          disabled={!hasNext}
          className="absolute right-2 md:right-5 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 hover:border-white/25 flex items-center justify-center transition-all duration-200 hover:scale-105 disabled:opacity-15 disabled:pointer-events-none shrink-0"
          aria-label="Next"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>

      {total > 1 && (
        <div className="shrink-0 px-4 pb-4 pt-3 bg-black/60 border-t border-white/8">
          <div
            ref={stripRef}
            className="flex gap-2 overflow-x-auto"
            style={{scrollbarWidth: "none", msOverflowStyle: "none"}}
          >
            {images.map((imgSrc, i) => (
              <button
                key={i}
                onClick={() => onJump?.(i)}
                className={`relative shrink-0 w-16 h-11 md:w-20 md:h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  i === activeIndex
                    ? "border-primary opacity-100 scale-[1.08] shadow-lg shadow-primary/30"
                    : "border-transparent opacity-35 hover:opacity-65 hover:border-white/30"
                }`}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={i === activeIndex}
              >
                <Image
                  src={imgSrc}
                  alt={`Thumbnail ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
