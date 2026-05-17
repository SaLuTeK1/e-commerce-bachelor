"use client";

import { ArrowRight, Dice5, LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isReady, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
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

    const result = await login({ email, password, remember });
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message ?? "Не вдалося увійти. Спробуйте ще раз.");
      return;
    }

    router.push("/profile");
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative hidden overflow-hidden bg-zinc-950 p-10 text-white lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(245,158,11,0.3),transparent_24rem),radial-gradient(circle_at_90%_80%,rgba(34,197,94,0.18),transparent_22rem)]" />
          <div className="relative flex h-full flex-col justify-between">
            <Link href="/" className="flex w-fit items-center gap-3" aria-label="На головну Desk&Dice">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-400 text-zinc-950">
                <Dice5 className="size-6" />
              </span>
              <span className="font-heading text-xl font-black">Desk&Dice</span>
            </Link>
            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-200">
                Особистий кабінет
              </p>
              <h1 className="font-heading text-4xl font-black tracking-tight">
                Повертайтесь до своїх улюблених партій.
              </h1>
              <p className="text-base leading-7 text-zinc-300">
                Увійдіть, щоб переглянути замовлення, статус доставки та добірки настільних ігор.
              </p>
            </div>
          </div>
        </div>

        <Card className="border-0 bg-transparent shadow-none">
          <CardHeader className="space-y-3 p-6 pb-3 sm:p-8 sm:pb-4">
            <CardTitle className="font-heading text-3xl font-black tracking-tight">
              Увійти
            </CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              Тестовий доступ: admin@gmail.com / admin123!
            </p>
          </CardHeader>
          <CardContent className="p-6 pt-3 sm:p-8 sm:pt-4">
            <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit}>
              <label className="space-y-2 text-sm font-medium">
                <span>Email</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@gmail.com"
                    className="h-12 rounded-2xl pl-10"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              <label className="space-y-2 text-sm font-medium">
                <span>Пароль</span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Введіть пароль"
                    className="h-12 rounded-2xl pl-10"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </label>

              <div className="mt-5 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                    className="size-4 rounded border-input accent-amber-500"
                  />
                  <span>Запам&apos;ятати мене</span>
                </label>
                <Link href="/login#forgot-password" className="font-medium text-amber-700 hover:text-amber-800">
                  Забули пароль?
                </Link>
              </div>

              {error ? (
                <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="h-12 w-full rounded-2xl" disabled={isSubmitting}>
                {isSubmitting ? "Вхід..." : "Увійти"}
                <ArrowRight className="size-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Ще не маєте акаунта?{" "}
              <Link href="/register" className="font-semibold text-amber-700 hover:text-amber-800">
                Зареєструватися
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
