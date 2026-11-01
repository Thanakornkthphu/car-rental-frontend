"use client";

import { useState } from "react";
import Image from "next/image";
import { CarFront } from "lucide-react";
import { cn } from "@/core/utils/cn.util";

interface CarImageGalleryProps {
  images: string[];
  alt: string;
}

export function CarImageGallery({ images, alt }: CarImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const activeImage = images.find((image) => image === selectedImage) ?? images[0];

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-card bg-border/40">
        {activeImage ? (
          <Image
            src={activeImage}
            alt={alt}
            fill
            preload
            sizes="(min-width: 640px) 600px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center" role="img" aria-label={`No photos available for ${alt}`}>
            <CarFront className="size-16 text-muted-foreground" aria-hidden="true" />
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto py-1">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              data-testid={`car-gallery-thumbnail-${index + 1}-button`}
              aria-label={`Show photo ${index + 1} of ${alt}`}
              aria-pressed={image === activeImage}
              onClick={() => setSelectedImage(image)}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-button border-2 bg-border/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                image === activeImage ? "border-brand" : "border-transparent hover:border-brand/50"
              )}
            >
              <Image src={image} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
