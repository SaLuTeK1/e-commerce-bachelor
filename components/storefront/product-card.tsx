"use client";

import { Clock, Heart, Star, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { useWishlist } from "@/components/storefront/wishlist-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isUpdatingWishlist, setIsUpdatingWishlist] = useState(false);
  const isWishlisted = isInWishlist(product.id);

  const handleWishlistClick = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setIsUpdatingWishlist(true);

    try {
      await toggleWishlist(product);
    } finally {
      setIsUpdatingWishlist(false);
    }
  };

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-xl">
      <div className="relative p-3 md:p-5">
        <Link href={`/products/${product.slug}`} className="block" aria-label={`Переглянути ${product.name}`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted md:aspect-[4/6]">
          <Image
            src={product.image}
            alt={`Обкладинка настільної гри ${product.name}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex gap-2">
            <Badge variant="warm">{product.category.name}</Badge>
            <Badge variant="outline" className="bg-background/85 backdrop-blur">
              {product.difficultyLabel}
            </Badge>
          </div>
        </div>
        </Link>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="absolute right-6 top-6 z-10 rounded-full bg-background/90 shadow-sm backdrop-blur md:right-8 md:top-8"
          onClick={handleWishlistClick}
          disabled={isUpdatingWishlist}
          aria-label={isWishlisted ? `Видалити ${product.name} з вішліста` : `Додати ${product.name} у вішліст`}
          aria-pressed={isWishlisted}
        >
          <Heart
            className={cn(
              "size-4 text-amber-600 transition-colors",
              isWishlisted && "fill-amber-500 text-amber-500"
            )}
          />
        </Button>
      </div>
      <CardContent className="space-y-4 p-3 md:p-4">
        <div className="space-y-2">
          <div className="flex flex-col md:flex-row items-start justify-between gap-2 md:gap-3">
            <Link
              href={`/products/${product.slug}`}
              className="font-heading text-lg font-semibold tracking-tight transition-colors hover:text-amber-700"
            >
              {product.name}
            </Link>
            <span className="font-heading text-lg font-bold">{formatCurrency(product.price)}</span>
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="size-3.5" />
            {product.players}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {product.playTime}
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        </div>
        <Button asChild className="w-full rounded-xl" size="lg">
          <Link href={`/products/${product.slug}`}>Детальніше</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
