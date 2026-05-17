"use client";

import { Dice5, Heart, LogIn, Search, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { useWishlist } from "@/components/storefront/wishlist-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoredCartCount } from "@/lib/cart";

const navItems = [
  { href: "/", label: "Головна" },
  { href: "/catalog", label: "Каталог" },
  { href: "/cart", label: "Кошик" },
  { href: "/checkout", label: "Оформлення" },
  { href: "/ai-chat", label: "AI-Чат", icon: Sparkles },
];

export function Navbar() {
  const [cartCount, setCartCount] = useState(0);
  const { isAuthenticated } = useAuth();
  const { productIds } = useWishlist();
  const authLink = isAuthenticated
    ? { href: "/profile", label: "Профіль", icon: UserRound }
    : { href: "/login", label: "Увійти", icon: LogIn };
  const AuthIcon = authLink.icon;

  useEffect(() => {
    const updateCartCount = () => setCartCount(getStoredCartCount());

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("cart-updated", updateCartCount);
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2" aria-label="Головна Desk&Dice">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-500 text-zinc-950 shadow-sm">
              <Dice5 className="size-5" />
            </span>
            <span className="font-heading text-lg font-black tracking-tight sm:text-xl">
              Desk&Dice
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Основна навігація">
            {navItems.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="rounded-xl">
                <Link href={item.href}>
                  {item.icon ? <item.icon className="size-4" /> : null}
                  {item.label}
                </Link>
              </Button>
            ))}
          </nav>

          <div className="ml-auto hidden w-full max-w-xs items-center md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Пошук: Каркассон, Катан, сімейні..."
                className="rounded-full pl-9"
                aria-label="Пошук настільних ігор"
              />
            </div>
          </div>

          {isAuthenticated ? (
            <Button asChild variant="outline" size="icon-lg" className="relative ml-auto rounded-full md:ml-2">
              <Link href="/wishlist" aria-label={`Відкрити вішліст, товарів: ${productIds.length}`}>
                <Heart className="size-5" />
                {productIds.length > 0 ? (
                  <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-zinc-950">
                    {productIds.length}
                  </span>
                ) : null}
              </Link>
            </Button>
          ) : null}

          <Button
            asChild
            variant="outline"
            size="icon-lg"
            className={isAuthenticated ? "relative rounded-full md:ml-2" : "relative ml-auto rounded-full md:ml-2"}
          >
            <Link href="/cart" aria-label={`Відкрити кошик, товарів: ${cartCount}`}>
              <ShoppingBag className="size-5" />
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-zinc-950">
                {cartCount}
              </span>
            </Link>
          </Button>

          <Button asChild variant={isAuthenticated ? "default" : "outline"} className="hidden rounded-full md:inline-flex">
            <Link href={authLink.href} aria-label={authLink.label}>
              <AuthIcon className="size-4" />
              {authLink.label}
            </Link>
          </Button>
        </div>

        <div className="mt-3 space-y-3 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Пошук настільних ігор..."
              className="rounded-full pl-9"
              aria-label="Пошук настільних ігор"
            />
          </div>
          <nav className="flex gap-1 overflow-x-auto pb-1" aria-label="Мобільна навігація">
            {navItems.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="shrink-0 rounded-full">
                <Link href={item.href}>
                  {item.icon ? <item.icon className="size-4" /> : null}
                  {item.label}
                </Link>
              </Button>
            ))}
            <Button asChild variant={isAuthenticated ? "default" : "outline"} className="shrink-0 rounded-full">
              <Link href={authLink.href}>
                <AuthIcon className="size-4" />
                {authLink.label}
              </Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
