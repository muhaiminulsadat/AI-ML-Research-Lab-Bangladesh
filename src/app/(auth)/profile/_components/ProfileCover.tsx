import Image from "next/image";
import type { CoverPhoto } from "@/lib/unsplash";
import CopyMemberId from "./CopyMemberId";

type ProfileCoverProps = {
  photo: CoverPhoto | null;
  memberId?: string | null;
};

export default function ProfileCover({ photo, memberId }: ProfileCoverProps) {
  return (
    <div
      className="relative h-44 w-full overflow-hidden bg-muted sm:h-64 lg:h-72"
      style={photo?.color ? { backgroundColor: photo.color } : undefined}
    >
      {photo && (
        <Image
          src={photo.url}
          alt={photo.alt}
          fill
          preload
          sizes="(min-width: 1024px) 1024px, 100vw"
          className="object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-105 motion-safe:duration-1000"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-card via-card/60 to-transparent" />


      {memberId && (
        <div className="absolute top-4 right-4">
          <CopyMemberId memberId={memberId} />
        </div>
      )}
    </div>
  );
}
