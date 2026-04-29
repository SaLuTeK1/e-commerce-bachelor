import { CreditCard, LockKeyhole, MapPin } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, initialCartItems } from "@/lib/mockData";

export default function CheckoutPage() {
  const subtotal = initialCartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );
  const shipping = subtotal > 3000 ? 0 : 120;
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <Badge variant="warm">Оформлення</Badge>
        <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
          Оформлення замовлення.
        </h1>
        <p className="text-lg leading-8 text-muted-foreground">
          Спрощена візуальна форма для доставки, оплати й перевірки складу замовлення.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-amber-600" />
              Дані доставки
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ім'я" placeholder="Олена" />
              <Field label="Прізвище" placeholder="Коваль" />
              <Field label="Email" placeholder="olena@example.com" type="email" />
              <Field label="Телефон" placeholder="+380 67 123 45 67" />
            </div>
            <Field label="Адреса" placeholder="вул. Хрещатик, 22" />
            <div className="grid gap-4 sm:grid-cols-[1fr_120px_140px]">
              <Field label="Місто" placeholder="Київ" />
              <Field label="Індекс" placeholder="01001" />
              <Field label="Країна" placeholder="Україна" />
            </div>

            <Separator />

            <div className="space-y-4">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold">
                <CreditCard className="size-5 text-amber-600" />
                Оплата
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Номер картки" placeholder="4242 4242 4242 4242" />
                <Field label="Ім'я на картці" placeholder="Olena Koval" />
                <Field label="Термін дії" placeholder="12 / 30" />
                <Field label="CVC" placeholder="123" />
              </div>
            </div>

            <Button size="lg" className="h-12 w-full rounded-xl">
              <LockKeyhole className="size-5" />
              Візуально оформити замовлення
            </Button>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Підсумок замовлення</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {initialCartItems.map((item) => (
              <div key={item.product.id} className="flex gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image
                    src={item.product.image}
                    alt={`Обкладинка настільної гри ${item.product.name}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">К-сть {item.quantity}</p>
                </div>
                <p className="font-semibold">{formatCurrency(item.product.price * item.quantity)}</p>
              </div>
            ))}
            <Separator />
            <SummaryRow label="Товари" value={formatCurrency(subtotal)} />
            <SummaryRow label="Доставка" value={shipping === 0 ? "Безкоштовно" : formatCurrency(shipping)} />
            <SummaryRow label="Разом" value={formatCurrency(total)} strong />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
}: {
  label: string;
  placeholder: string;
  type?: string;
}) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span>{label}</span>
      <Input type={type} placeholder={placeholder} />
    </label>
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
