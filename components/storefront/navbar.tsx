import { Dice5, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialCartItems } from "@/lib/mockData";

const navItems = [
  { href: "/", label: "Головна" },
  { href: "/catalog", label: "Каталог" },
  { href: "/cart", label: "Кошик" },
  { href: "/checkout", label: "Оформлення" },
];

export function Navbar() {
  const cartCount = initialCartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2" aria-label="Головна Meeple Market">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-500 text-zinc-950 shadow-sm">
              <Dice5 className="size-5" />
            </span>
            <span className="font-heading text-lg font-black tracking-tight sm:text-xl">
              Meeple Market
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="rounded-xl">
                <Link href={item.href}>{item.label}</Link>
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

          <Button asChild variant="outline" size="icon-lg" className="relative ml-auto rounded-full md:ml-2">
            <Link href="/cart" aria-label={`Відкрити кошик, товарів: ${cartCount}`}>
              <ShoppingBag className="size-5" />
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold text-zinc-950">
                {cartCount}
              </span>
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
          <nav className="flex gap-1 overflow-x-auto pb-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="shrink-0 rounded-full">
                <Link href={item.href}>{item.label}</Link>
              </Button>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
