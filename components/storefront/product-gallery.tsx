"use client";

import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-white shadow-2xl">
        <Image
          src={activeImage}
          alt={`Обране зображення галереї ${name}`}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-contain"
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {images.map((image, index) => (
          <Button
            key={`${image}-${index}`}
            type="button"
            variant="outline"
            className={cn(
              "relative h-auto overflow-hidden bg-white rounded-2xl border p-0",
              activeImage === image && "border-amber-500 ring-3 ring-amber-500/25"
            )}
            onClick={() => setActiveImage(image)}
            aria-label={`Показати зображення ${index + 1} для ${name}`}
          >
            <span className="relative block aspect-[4/5] w-full">
              <Image
                src={image}
                alt={`Мініатюра ${index + 1} для ${name}`}
                fill
                sizes="140px"
                className="object-contain"
              />
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}
