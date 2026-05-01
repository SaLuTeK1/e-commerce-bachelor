"use client";

import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getApiErrorMessage, productsApi } from "@/lib/api";
import { hydrateCartItems, getStoredCart, saveStoredCart } from "@/lib/cart";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/lib/types";

export function CartContent() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    productsApi
      .getAll({ limit: 50, sort: "recommended" })
      .then((response) => {
        if (!isActive) {
          return;
        }

        const nextItems = hydrateCartItems(response.items, getStoredCart());
        setItems(nextItems);
        saveStoredCart(nextItems);
      })
      .catch((requestError: unknown) => {
        if (isActive) {
          setError(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.product.price * item.quantity, 0),
    [items]
  );
  const shipping = subtotal > 3000 ? 0 : 120;
  const total = subtotal + shipping;

  const updateQuantity = (id: string, nextQuantity: number) => {
    setItems((current) =>
      {
        const nextItems = current
        .map((item) =>
          item.product.id === id ? { ...item, quantity: Math.max(1, nextQuantity) } : item
        )
          .filter((item) => item.quantity > 0);

        saveStoredCart(nextItems);
        return nextItems;
      }
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => {
      const nextItems = current.filter((item) => item.product.id !== id);
      saveStoredCart(nextItems);

      return nextItems;
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="size-5 text-amber-600" />
            Товари в кошику
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? <p className="text-sm text-muted-foreground">Завантаження кошика...</p> : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!isLoading && items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Кошик порожній. Додайте гру з каталогу.</p>
          ) : null}
          {items.map((item) => (
            <div
              key={item.product.id}
              className="grid gap-4 rounded-2xl border border-border/70 p-3 sm:grid-cols-[120px_1fr] sm:p-4"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={item.product.image}
                  alt={`Обкладинка настільної гри ${item.product.name}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-heading text-lg font-semibold transition-colors hover:text-amber-700"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{item.product.shortDescription}</p>
                  <p className="font-semibold">{formatCurrency(item.product.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Зменшити кількість ${item.product.name}`}
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  >
                    <Minus className="size-4" />
                  </Button>
                  <span className="min-w-8 text-center font-semibold">{item.quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Збільшити кількість ${item.product.name}`}
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  >
                    <Plus className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Видалити ${item.product.name}`}
                    onClick={() => removeItem(item.product.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle>Підсумок замовлення</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SummaryRow label="Товари" value={formatCurrency(subtotal)} />
          <SummaryRow label="Доставка" value={shipping === 0 ? "Безкоштовно" : formatCurrency(shipping)} />
          <SummaryRow label="Захищене пакування" value="Включено" />
          <Separator />
          <SummaryRow label="Разом" value={formatCurrency(total)} strong />
          <Button asChild size="lg" className="w-full rounded-xl">
            <Link href="/checkout">Перейти до оформлення</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex items-center justify-between text-lg font-bold" : "flex items-center justify-between text-sm"}>
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
