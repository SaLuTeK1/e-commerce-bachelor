"use client";

import { CreditCard, LockKeyhole, MapPin } from "lucide-react";
import Image from "next/image";
import { type FormEvent, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { getApiErrorMessage, ordersApi, productsApi } from "@/lib/api";
import { getStoredCart, hydrateCartItems, saveStoredCart } from "@/lib/cart";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/lib/types";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Україна");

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
          setMessage(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (items.length === 0) {
      setMessage("Кошик порожній.");
      return;
    }

    setIsSubmitting(true);

    try {
      const order = await ordersApi.create({
        customerName: `${firstName} ${lastName}`.trim(),
        customerEmail: email,
        phone,
        address,
        city,
        postalCode,
        country,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      setMessage(`Замовлення ${order.orderNumber} створено.`);
      saveStoredCart([]);
      setItems([]);
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
      alert(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
    } finally {
      setIsSubmitting(false);
    }
  };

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
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ім'я" placeholder="Олена" value={firstName} onChange={setFirstName} />
              <Field label="Прізвище" placeholder="Коваль" value={lastName} onChange={setLastName} />
              <Field label="Email" placeholder="olena@example.com" type="email" value={email} onChange={setEmail} />
              <Field label="Телефон" placeholder="+380 67 123 45 67" value={phone} onChange={setPhone} />
            </div>
            <Field label="Адреса" placeholder="вул. Хрещатик, 22" value={address} onChange={setAddress} />
            <div className="grid gap-4 sm:grid-cols-[1fr_120px_140px]">
              <Field label="Місто" placeholder="Київ" value={city} onChange={setCity} />
              <Field label="Індекс" placeholder="01001" value={postalCode} onChange={setPostalCode} />
              <Field label="Країна" placeholder="Україна" value={country} onChange={setCountry} />
            </div>

            <Separator />

            <div className="space-y-4">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold">
                <CreditCard className="size-5 text-amber-600" />
                Оплата
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Номер картки" placeholder="4242 4242 4242 4242" required={false} />
                <Field label="Ім'я на картці" placeholder="Olena Koval" required={false} />
                <Field label="Термін дії" placeholder="12 / 30" required={false} />
                <Field label="CVC" placeholder="123" required={false} />
              </div>
            </div>

            {message ? <p className="rounded-xl bg-muted px-4 py-3 text-sm">{message}</p> : null}

            <Button size="lg" className="h-12 w-full rounded-xl" disabled={isSubmitting || isLoading || items.length === 0}>
              <LockKeyhole className="size-5" />
              {isSubmitting ? "Створення замовлення..." : "Оформити замовлення"}
            </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Підсумок замовлення</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? <p className="text-sm text-muted-foreground">Завантаження кошика...</p> : null}
            {items.map((item) => (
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
  value,
  onChange,
  required = true,
}: {
  label: string;
  placeholder: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span>{label}</span>
      <Input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        required={required}
      />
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
