"use client";

import { ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isReady, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/profile");
    }
  }, [isAuthenticated, isReady, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await register({ name, email, password, confirmPassword });
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message ?? "Не вдалося створити акаунт.");
      return;
    }

    router.push("/profile");
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
        <Card className="overflow-hidden border-border/70 shadow-sm">
          <div className="bg-zinc-950 px-6 py-8 text-white sm:px-8">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-200">
              Новий гравець
            </p>
            <h1 className="mt-3 font-heading text-3xl font-black tracking-tight sm:text-4xl">
              Створіть особистий кабінет.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300">
              Збережіть дані профілю й отримайте швидкий доступ до замовлень настільних ігор.
            </p>
          </div>

          <CardHeader className="space-y-2 p-6 pb-3 sm:p-8 sm:pb-4">
            <CardTitle className="font-heading text-2xl font-black tracking-tight">
              Реєстрація
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Усі поля обов&apos;язкові для заповнення.
            </p>
          </CardHeader>
          <CardContent className="p-6 pt-3 sm:p-8 sm:pt-4">
            <form className="grid grid-cols-1 gap-5" onSubmit={handleSubmit}>
              <AuthField
                label="Ім'я"
                icon={<UserRound className="size-4" />}
                value={name}
                onChange={setName}
                placeholder="Адміністратор"
                autoComplete="name"
              />
              <AuthField
                label="Email"
                icon={<Mail className="size-4" />}
                value={email}
                onChange={setEmail}
                placeholder="admin@gmail.com"
                type="email"
                autoComplete="email"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <AuthField
                  label="Пароль"
                  icon={<LockKeyhole className="size-4" />}
                  value={password}
                  onChange={setPassword}
                  placeholder="Введіть пароль"
                  type="password"
                  autoComplete="new-password"
                />
                <AuthField
                  label="Підтвердити пароль"
                  icon={<LockKeyhole className="size-4" />}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Повторіть пароль"
                  type="password"
                  autoComplete="new-password"
                />
              </div>

              {error ? (
                <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="h-12 w-full rounded-2xl" disabled={isSubmitting}>
                {isSubmitting ? "Створення акаунта..." : "Зареєструватися"}
                <ArrowRight className="size-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Уже маєте акаунт?{" "}
              <Link href="/login" className="font-semibold text-amber-700 hover:text-amber-800">
                Увійти
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AuthField({
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  autoComplete: string;
}) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span>{label}</span>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
        <Input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="h-12 rounded-2xl pl-10"
          autoComplete={autoComplete}
          required
        />
      </div>
    </label>
  );
}
