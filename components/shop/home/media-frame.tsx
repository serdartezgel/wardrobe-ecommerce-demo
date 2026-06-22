import Image from "next/image";
import { ImageIcon } from "lucide-react";

type MediaFrameProps = {
  src: string | null;
  alt: string;
  label: string;
  priority?: boolean;
};

export function MediaFrame({ src, alt, label, priority }: MediaFrameProps) {
  return (
    <div className="relative flex aspect-4/5 min-h-0 overflow-hidden rounded-3xl border border-border bg-muted">
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center text-muted-foreground">
          <ImageIcon aria-hidden="true" />
          <span className="text-xs font-medium uppercase">{label}</span>
        </div>
      )}
    </div>
  );
}
