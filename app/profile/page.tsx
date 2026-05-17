"use client";

import { CalendarDays, ChevronRight, LayoutDashboard, LogOut, PackageCheck, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getApiErrorMessage, ordersApi } from "@/lib/api";
import { formatCurrency, formatOrderDate } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isReady, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isReady, router]);

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return;
    }

    let isActive = true;

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      setIsOrdersLoading(true);
      setOrdersError("");

      ordersApi
        .getMine({ page: 1, limit: 10 })
        .then((response) => {
          if (isActive) {
            setOrders(response.items);
          }
        })
        .catch((requestError: unknown) => {
          if (isActive) {
            setOrdersError(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
          }
        })
        .finally(() => {
          if (isActive) {
            setIsOrdersLoading(false);
          }
        });
      });

    return () => {
      isActive = false;
    };
  }, [isAuthenticated, isReady]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!isReady || !user) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <p className="rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-medium text-muted-foreground">
          Завантаження особистого кабінету...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground" aria-label="Навігаційні ланцюжки">
        <Link href="/" className="transition-colors hover:text-amber-700">
          Головна
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span className="font-medium text-foreground">Особистий кабінет</span>
      </nav>

      <section className="overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-sm">
        <div className="relative px-5 py-8 sm:px-8 lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(245,158,11,0.32),transparent_24rem),radial-gradient(circle_at_90%_40%,rgba(34,197,94,0.18),transparent_28rem)]" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-3xl bg-amber-400 text-zinc-950 shadow-sm sm:size-20">
                <UserRound className="size-8" />
              </div>
              <div>
                <Badge variant="warm" className="mb-3">
                  Профіль покупця
                </Badge>
                <h1 className="font-heading text-3xl font-black tracking-tight sm:text-4xl">
                  {user.name}
                </h1>
                <p className="mt-2 text-sm text-zinc-300 sm:text-base">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              {user.role === "ADMIN" ? (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full border-amber-300/40 bg-amber-400 text-zinc-950 hover:bg-amber-300 hover:text-zinc-950"
                >
                  <Link href="/admin">
                    <LayoutDashboard className="size-4" />
                    Admin Panel
                  </Link>
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleLogout}
                className="h-11 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-4" />
                Вийти
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="outline">Мої замовлення</Badge>
            <h2 className="font-heading text-3xl font-black tracking-tight">
              Історія покупок настільних ігор
            </h2>
            <p className="max-w-2xl text-muted-foreground">
              Слідкуйте за статусами доставок і швидко переглядайте, які ігри вже потрапили до вашої колекції.
            </p>
          </div>
          <p className="text-sm font-medium text-muted-foreground">Усього замовлень: {orders.length}</p>
        </div>

        <div className="grid gap-5">
          {isOrdersLoading ? <p className="text-sm text-muted-foreground">Завантаження замовлень...</p> : null}
          {ordersError ? <p className="text-sm text-destructive">{ordersError}</p> : null}
          {!isOrdersLoading && orders.length === 0 ? (
            <Card>
              <CardContent className="p-5 text-sm text-muted-foreground">
                У вас поки немає замовлень.
              </CardContent>
            </Card>
          ) : null}
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      </section>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <Card className="overflow-hidden transition-all hover:-translate-y-0.5 hover:border-amber-300">
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            <PackageCheck className="size-5 text-amber-600" />
            Замовлення #{order.orderNumber}
          </CardTitle>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            {formatOrderDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={order.status} />
          <p className="rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-950">
            {formatCurrency(order.total)}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Separator />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold">Ігри в замовленні</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.items.map((item) => item.product.name).join(", ")}
            </p>
          </div>
          <div className="flex -space-x-3">
            {order.items.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.product.slug}`}
                className="relative size-16 overflow-hidden rounded-2xl border-2 border-card bg-muted shadow-sm transition-transform hover:z-10 hover:-translate-y-1"
                aria-label={`Відкрити гру ${item.product.name}`}
              >
                <Image
                  src={item.product.image}
                  alt={`Міні-зображення настільної гри ${item.product.name}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </Link>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const statusClassName: Record<OrderStatus, string> = {
    DELIVERED: "bg-emerald-100 text-emerald-800",
    IN_TRANSIT: "bg-sky-100 text-sky-800",
    PROCESSING: "bg-amber-100 text-amber-900",
    CANCELLED: "bg-zinc-100 text-zinc-700",
  };
  const statusLabel: Record<OrderStatus, string> = {
    DELIVERED: "Доставлено",
    IN_TRANSIT: "В дорозі",
    PROCESSING: "Обробляється",
    CANCELLED: "Скасовано",
  };

  return (
    <span className={`rounded-full px-4 py-2 text-sm font-semibold ${statusClassName[status]}`}>
      {statusLabel[status]}
    </span>
  );
}
