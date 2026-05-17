"use client";

import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { ProductCard } from "@/components/storefront/product-card";
import { useWishlist } from "@/components/storefront/wishlist-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function WishlistPage() {
  const router = useRouter();
  const { isAuthenticated, isReady } = useAuth();
  const { items, isLoading } = useWishlist();

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isReady, router]);

  if (!isReady) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <p className="rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-medium text-muted-foreground">
          Завантаження вішліста...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-4">
          <Badge variant="warm">Вішліст</Badge>
          <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
            Мої збережені настільні ігри
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Зберігайте ігри, які хочете переглянути або купити пізніше.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/catalog">
            <ShoppingBag className="size-4" />
            До каталогу
          </Link>
        </Button>
      </div>

      {isLoading ? <p className="text-sm text-muted-foreground">Оновлюємо вішліст...</p> : null}

      {!isLoading && items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <Heart className="size-6" />
            </span>
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-bold">Вішліст порожній</h2>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                Натисніть сердечко на картці товару, щоб додати гру в цей список.
              </p>
            </div>
            <Button asChild className="rounded-full">
              <Link href="/catalog">Обрати гру</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.id} product={item.product} />
        ))}
      </div>
    </div>
  );
}
