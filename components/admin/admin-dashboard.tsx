"use client";

import { Boxes, ClipboardList, LayoutDashboard, PackagePlus, ShieldAlert, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage, ordersApi, productsApi, usersApi } from "@/lib/api";
import { formatCurrency, formatOrderDate } from "@/lib/format";
import type { Order, OrderStatus, PaginationMeta, Product, User, UserRole } from "@/lib/types";

interface ResourceState<T> {
  data: T;
  isLoading: boolean;
  error: string;
  meta?: PaginationMeta;
}

const emptyProductsState: ResourceState<Product[]> = {
  data: [],
  isLoading: true,
  error: "",
};

const emptyOrdersState: ResourceState<Order[]> = {
  data: [],
  isLoading: true,
  error: "",
};

const emptyUsersState: ResourceState<User[]> = {
  data: [],
  isLoading: true,
  error: "",
};

const pageSize = 10;
const allOrderStatuses = "ALL";
const orderStatusOptions: Array<OrderStatus | typeof allOrderStatuses> = [
  allOrderStatuses,
  "PROCESSING",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
];

const orderStatusLabels: Record<OrderStatus | typeof allOrderStatuses, string> = {
  ALL: "Усі статуси",
  PROCESSING: "Обробляється",
  IN_TRANSIT: "В дорозі",
  DELIVERED: "Доставлено",
  CANCELLED: "Скасовано",
};

export function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, isReady } = useAuth();
  const [productsState, setProductsState] = useState<ResourceState<Product[]>>(emptyProductsState);
  const [ordersState, setOrdersState] = useState<ResourceState<Order[]>>(emptyOrdersState);
  const [usersState, setUsersState] = useState<ResourceState<User[]>>(emptyUsersState);
  const [ordersPage, setOrdersPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const [orderStatus, setOrderStatus] = useState<OrderStatus | typeof allOrderStatuses>(allOrderStatuses);
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (isReady && (!isAuthenticated || !isAdmin)) {
      router.replace("/");
    }
  }, [isAdmin, isAuthenticated, isReady, router]);

  useEffect(() => {
    if (!isReady || !isAdmin) {
      return;
    }

    let isActive = true;

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      setProductsState((current) => ({ ...current, isLoading: true, error: "" }));
      setOrdersState((current) => ({ ...current, isLoading: true, error: "" }));
      setUsersState((current) => ({ ...current, isLoading: true, error: "" }));

      Promise.allSettled([
        productsApi.getAll({ page: 1, limit: 50, sort: "newest" }),
        ordersApi.getAll({
          page: ordersPage,
          limit: pageSize,
          status: orderStatus === allOrderStatuses ? undefined : orderStatus,
        }),
        usersApi.getAll({ page: usersPage, limit: pageSize }),
      ]).then(([productsResult, ordersResult, usersResult]) => {
        if (!isActive) {
          return;
        }

        if (productsResult.status === "fulfilled") {
          setProductsState({
            data: productsResult.value.items,
            isLoading: false,
            error: "",
            meta: productsResult.value.meta,
          });
        } else {
          setProductsState({ data: [], isLoading: false, error: getRequestErrorMessage(productsResult.reason) });
        }

        if (ordersResult.status === "fulfilled") {
          setOrdersState({
            data: ordersResult.value.items,
            isLoading: false,
            error: "",
            meta: ordersResult.value.meta,
          });
        } else {
          setOrdersState({ data: [], isLoading: false, error: getRequestErrorMessage(ordersResult.reason) });
        }

        if (usersResult.status === "fulfilled") {
          setUsersState({
            data: usersResult.value.items,
            isLoading: false,
            error: "",
            meta: usersResult.value.meta,
          });
        } else {
          setUsersState({ data: [], isLoading: false, error: getRequestErrorMessage(usersResult.reason) });
        }
      });
    });

    return () => {
      isActive = false;
    };
  }, [isAdmin, isReady, orderStatus, ordersPage, usersPage]);

  if (!isReady) {
    return <AdminPageStatus message="Завантаження адмін-панелі..." />;
  }

  if (!isAdmin) {
    return (
      <AdminPageStatus
        icon={<ShieldAlert className="size-5" />}
        message="У вас немає доступу до адмін-панелі. Повертаємо на головну..."
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-sm">
        <div className="relative px-5 py-8 sm:px-8 lg:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(245,158,11,0.32),transparent_24rem),radial-gradient(circle_at_90%_40%,rgba(34,197,94,0.16),transparent_28rem)]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <Badge variant="warm" className="w-fit">
                Admin
              </Badge>
              <div className="space-y-3">
                <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
                  Керування магазином
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-zinc-300 sm:text-base">
                  Керуйте інвентарем настільних ігор, стежте за замовленнями покупців і переглядайте облікові записи користувачів з одного панелі керування.
                </p>
              </div>
            </div>
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/profile">Назад до профілю</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard icon={<Boxes className="size-5" />} label="Товари" value={productsState.meta?.total ?? productsState.data.length} />
        <SummaryCard icon={<ClipboardList className="size-5" />} label="Замовлення" value={ordersState.meta?.total ?? ordersState.data.length} />
        <SummaryCard icon={<UsersRound className="size-5" />} label="Користувачі" value={usersState.meta?.total ?? usersState.data.length} />
      </div>

      <Tabs defaultValue="products">
        <TabsList aria-label="Admin dashboard sections">
          <TabsTrigger value="products">Товари</TabsTrigger>
          <TabsTrigger value="orders">Замовлення</TabsTrigger>
          <TabsTrigger value="users">Користувачі</TabsTrigger>
        </TabsList>
        <TabsContent value="products">
          <ProductsTable state={productsState} />
        </TabsContent>
        <TabsContent value="orders">
          <OrdersTable
            state={ordersState}
            status={orderStatus}
            onStatusChange={(nextStatus) => {
              setOrderStatus(nextStatus);
              setOrdersPage(1);
            }}
            onPageChange={setOrdersPage}
          />
        </TabsContent>
        <TabsContent value="users">
          <UsersTable state={usersState} onPageChange={setUsersPage} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-black">{value}</p>
        </div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-900">
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}

function ProductsTable({ state }: { state: ResourceState<Product[]> }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button asChild className="rounded-full">
          <Link href="/admin/products/new">
            <PackagePlus className="size-4" />
            Створити товар
          </Link>
        </Button>
      </div>
      <AdminTableCard
        title="Товари"
        description="Каталог товарів, отриманих з API керування товарами."
        isLoading={state.isLoading}
        error={state.error}
        emptyMessage="Товарів не знайдено."
        colSpan={6}
        rowCount={state.data.length}
        header={
          <TableRow>
            <TableHead>Назва</TableHead>
            <TableHead>Категорія</TableHead>
            <TableHead>Ціна</TableHead>
            <TableHead>Кількість</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead>Оновлено</TableHead>
          </TableRow>
        }
      >
        {state.data.map((product) => (
          <TableRow key={product.id}>
            <TableCell>
              <div className="space-y-1">
                <p className="font-semibold">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.sku}</p>
              </div>
            </TableCell>
            <TableCell>{product.category.name}</TableCell>
            <TableCell>{formatCurrency(product.price)}</TableCell>
            <TableCell>{product.stockQuantity}</TableCell>
            <TableCell>
              <BooleanBadge enabled={product.isActive} enabledLabel="Active" disabledLabel="Hidden" />
            </TableCell>
            <TableCell>{formatOptionalDate(product.updatedAt ?? product.createdAt)}</TableCell>
          </TableRow>
        ))}
      </AdminTableCard>
    </div>
  );
}

function OrdersTable({
  state,
  status,
  onStatusChange,
  onPageChange,
}: {
  state: ResourceState<Order[]>;
  status: OrderStatus | typeof allOrderStatuses;
  onStatusChange: (status: OrderStatus | typeof allOrderStatuses) => void;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">Фільтр за статусом</p>
            <p className="text-sm text-muted-foreground">Параметр Swagger: <span className="font-mono">status</span></p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Фільтр замовлень за статусом">
            {orderStatusOptions.map((option) => (
              <Button
                key={option}
                type="button"
                variant={status === option ? "default" : "outline"}
                className="rounded-full"
                onClick={() => onStatusChange(option)}
              >
                {orderStatusLabels[option]}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
      <AdminTableCard
        title="Orders"
        description="Customer orders and fulfillment statuses."
        isLoading={state.isLoading}
        error={state.error}
        emptyMessage="No orders found."
        colSpan={6}
        meta={state.meta}
        rowCount={state.data.length}
        onPageChange={onPageChange}
        header={
          <TableRow>
            <TableHead>Замовлення</TableHead>
            <TableHead>Покупець</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead>Оплата</TableHead>
            <TableHead>Загальна сума</TableHead>
            <TableHead>Дата</TableHead>
          </TableRow>
        }
      >
        {state.data.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-semibold">#{order.orderNumber}</TableCell>
            <TableCell>
              <div className="space-y-1">
                <p>{order.customerName}</p>
                <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
              </div>
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} label={order.statusLabel} />
            </TableCell>
            <TableCell>{order.paymentStatus}</TableCell>
            <TableCell>{formatCurrency(order.total)}</TableCell>
            <TableCell>{formatOrderDate(order.createdAt)}</TableCell>
          </TableRow>
        ))}
      </AdminTableCard>
    </div>
  );
}

function UsersTable({
  state,
  onPageChange,
}: {
  state: ResourceState<User[]>;
  onPageChange: (page: number) => void;
}) {
  return (
    <AdminTableCard
      title="Users"
      description="Customer and administrator accounts."
      isLoading={state.isLoading}
      error={state.error}
      emptyMessage="No users found."
      colSpan={5}
      meta={state.meta}
      rowCount={state.data.length}
      onPageChange={onPageChange}
      header={
        <TableRow>
          <TableHead>Ім&apos;я</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Роль</TableHead>
          <TableHead>Створено</TableHead>
          <TableHead>Оновлено</TableHead>
        </TableRow>
      }
    >
      {state.data.map((account) => (
        <TableRow key={account.id}>
          <TableCell className="font-semibold">{account.name}</TableCell>
          <TableCell>{account.email}</TableCell>
          <TableCell>
            <RoleBadge role={account.role} />
          </TableCell>
          <TableCell>{formatOptionalDate(account.createdAt)}</TableCell>
          <TableCell>{formatOptionalDate(account.updatedAt)}</TableCell>
        </TableRow>
      ))}
    </AdminTableCard>
  );
}

function AdminTableCard({
  title,
  description,
  isLoading,
  error,
  emptyMessage,
  rowCount,
  meta,
  onPageChange,
  colSpan,
  header,
  children,
}: {
  title: string;
  description: string;
  isLoading: boolean;
  error: string;
  emptyMessage: string;
  rowCount: number;
  meta?: PaginationMeta;
  onPageChange?: (page: number) => void;
  colSpan: number;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const totalRecords = meta?.total ?? rowCount;
  const currentPage = meta?.page ?? 1;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <Badge variant="outline">{isLoading ? "Завантаження..." : `${totalRecords} записів`}</Badge>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="p-0">
        <Table>
          <TableHeader>{header}</TableHeader>
          <TableBody>
            {isLoading ? <LoadingRows colSpan={colSpan} /> : null}
            {!isLoading && error ? <MessageRow colSpan={colSpan} message={error} tone="error" /> : null}
            {!isLoading && !error && rowCount === 0 ? (
              <MessageRow colSpan={colSpan} message={emptyMessage} />
            ) : null}
            {!isLoading && !error ? children : null}
          </TableBody>
        </Table>
        {meta && onPageChange ? (
          <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Сторінка {currentPage} з {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={isLoading || currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
              >
                Попередня
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                disabled={isLoading || currentPage >= totalPages}
                onClick={() => onPageChange(currentPage + 1)}
              >
                Наступна
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function LoadingRows({ colSpan }: { colSpan: number }) {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <TableRow key={index}>
          <TableCell colSpan={colSpan}>
            <div className="h-5 w-full animate-pulse rounded-full bg-muted" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function MessageRow({
  colSpan,
  message,
  tone = "default",
}: {
  colSpan: number;
  message: string;
  tone?: "default" | "error";
}) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className={tone === "error" ? "text-destructive" : "text-muted-foreground"}>
        {message}
      </TableCell>
    </TableRow>
  );
}

function BooleanBadge({
  enabled,
  enabledLabel,
  disabledLabel,
}: {
  enabled: boolean;
  enabledLabel: string;
  disabledLabel: string;
}) {
  return (
    <span
      className={
        enabled
          ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
          : "rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700"
      }
    >
      {enabled ? enabledLabel : disabledLabel}
    </span>
  );
}

function OrderStatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  const statusClassName: Record<OrderStatus, string> = {
    DELIVERED: "bg-emerald-100 text-emerald-800",
    IN_TRANSIT: "bg-sky-100 text-sky-800",
    PROCESSING: "bg-amber-100 text-amber-900",
    CANCELLED: "bg-zinc-100 text-zinc-700",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassName[status]}`}>
      {label}
    </span>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={
        role === "ADMIN"
          ? "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900"
          : "rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"
      }
    >
      {role}
    </span>
  );
}

function AdminPageStatus({ message, icon }: { message: string; icon?: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <p className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-medium text-muted-foreground">
        {icon ?? <LayoutDashboard className="size-5" />}
        {message}
      </p>
    </div>
  );
}

function getRequestErrorMessage(requestError: unknown) {
  return requestError instanceof Error ? requestError.message : getApiErrorMessage(500);
}

function formatOptionalDate(value?: string) {
  return value ? formatOrderDate(value) : "N/A";
}
