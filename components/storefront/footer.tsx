import { Dice5, Mail, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-zinc-950 text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2" aria-label="Головна Meeple Market">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-500 text-zinc-950">
              <Dice5 className="size-5" />
            </span>
            <span className="font-heading text-xl font-black tracking-tight">Meeple Market</span>
          </Link>
          <p className="max-w-md text-sm leading-6 text-zinc-400">
            Добірка настільних ігор для родин, колекціонерів і тих, хто любить сильні партії
            вихідними.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <h2 className="font-semibold text-white">Магазин</h2>
          <Link href="/catalog" className="block text-zinc-400 transition-colors hover:text-amber-300">
            Каталог
          </Link>
          <Link href="/cart" className="block text-zinc-400 transition-colors hover:text-amber-300">
            Кошик
          </Link>
          <Link href="/checkout" className="block text-zinc-400 transition-colors hover:text-amber-300">
            Оформлення
          </Link>
        </div>
        <div className="space-y-3 text-sm">
          <h2 className="font-semibold text-white">Сервіс</h2>
          <p className="flex items-center gap-2 text-zinc-400">
            <Truck className="size-4 text-amber-300" /> Швидка доставка Україною
          </p>
          <p className="flex items-center gap-2 text-zinc-400">
            <ShieldCheck className="size-4 text-amber-300" /> Захищене пакування коробок
          </p>
          <p className="flex items-center gap-2 text-zinc-400">
            <Mail className="size-4 text-amber-300" /> support@meeple.market
          </p>
          <p className="flex items-center gap-2 text-zinc-400">
            <MessageCircle className="size-4 text-amber-300" /> @meeplemarket
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-zinc-500">
        Демоверсія магазину з мок-даними українською мовою.
      </div>
    </footer>
  );
}
