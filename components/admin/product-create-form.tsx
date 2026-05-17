"use client";

import { ArrowLeft, PackagePlus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { categoriesApi, getApiErrorMessage, productsApi } from "@/lib/api";
import type { Category, CreateProductDto, ProductDifficulty } from "@/lib/types";

interface ProductFormState {
  name: string;
  slug: string;
  price: string;
  rating: string;
  players: string;
  minPlayers: string;
  maxPlayers: string;
  playTime: string;
  age: string;
  difficulty: ProductDifficulty;
  difficultyLabel: string;
  theme: string;
  image: string;
  gallery: string;
  shortDescription: string;
  description: string;
  featured: boolean;
  supplements: string;
  accessories: string;
  publisher: string;
  language: string;
  textInGame: string;
  inBoxDetailed: string;
  sku: string;
  barcode: string;
  youtubeEmbedUrl: string;
  stockQuantity: string;
  isActive: boolean;
  categoryId: string;
}

const initialFormState: ProductFormState = {
  name: "",
  slug: "",
  price: "",
  rating: "0",
  players: "",
  minPlayers: "1",
  maxPlayers: "4",
  playTime: "",
  age: "",
  difficulty: "EASY",
  difficultyLabel: "Легка",
  theme: "",
  image: "",
  gallery: "",
  shortDescription: "",
  description: "",
  featured: false,
  supplements: "",
  accessories: "",
  publisher: "",
  language: "Українська",
  textInGame: "",
  inBoxDetailed: "",
  sku: "",
  barcode: "",
  youtubeEmbedUrl: "",
  stockQuantity: "0",
  isActive: true,
  categoryId: "",
};

const difficultyLabels: Record<ProductDifficulty, string> = {
  EASY: "Легка",
  MEDIUM: "Середня",
  HARD: "Висока",
};

export function ProductCreateForm() {
  const router = useRouter();
  const { user, isAuthenticated, isReady } = useAuth();
  const [form, setForm] = useState<ProductFormState>(initialFormState);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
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

      setIsLoadingCategories(true);
      setMessage("");

      categoriesApi
        .getAll()
        .then((items) => {
          if (!isActive) {
            return;
          }

          setCategories(items);
          setForm((current) => ({
            ...current,
            categoryId: current.categoryId || items[0]?.id || "",
          }));
        })
        .catch((requestError: unknown) => {
          if (isActive) {
            setMessage(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoadingCategories(false);
          }
        });
    });

    return () => {
      isActive = false;
    };
  }, [isAdmin, isReady]);

  const updateField = <Key extends keyof ProductFormState>(key: Key, value: ProductFormState[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleDifficultyChange = (value: ProductDifficulty) => {
    setForm((current) => ({
      ...current,
      difficulty: value,
      difficultyLabel: difficultyLabels[value],
    }));
  };

  const handleNameChange = (value: string) => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: current.slug || slugify(value),
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const payload = buildProductPayload(form);
      await productsApi.create(payload);
      router.push("/admin");
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
      setIsSubmitting(false);
    }
  };

  if (!isReady) {
    return <PageStatus message="Завантаження форми товару..." />;
  }

  if (!isAdmin) {
    return (
      <PageStatus
        icon={<ShieldAlert className="size-5" />}
        message="У вас немає доступу до створення товарів."
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-3xl space-y-4">
          <Badge variant="warm">Admin</Badge>
          <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
            Створення товару
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Заповніть дані настільної гри згідно DTO `CreateProductDto` з API.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/admin">
            <ArrowLeft className="size-4" />
            Назад в адмінку
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PackagePlus className="size-5 text-amber-600" />
            Дані товару
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-8" onSubmit={handleSubmit}>
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Основна інформація</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="Назва" value={form.name} onChange={handleNameChange} required />
                <TextField label="Slug" value={form.slug} onChange={(value) => updateField("slug", value)} required />
                <TextField label="SKU" value={form.sku} onChange={(value) => updateField("sku", value)} required />
                <TextField label="Штрихкод" value={form.barcode} onChange={(value) => updateField("barcode", value)} required />
              </div>
              <TextareaField
                label="Короткий опис"
                value={form.shortDescription}
                onChange={(value) => updateField("shortDescription", value)}
                required
              />
              <TextareaField
                label="Повний опис"
                value={form.description}
                onChange={(value) => updateField("description", value)}
                required
              />
            </section>

            <Separator />

            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Каталог і ціна</h2>
              <div className="grid gap-4 md:grid-cols-3">
                <SelectField
                  label="Категорія"
                  value={form.categoryId}
                  onChange={(value) => updateField("categoryId", value)}
                  disabled={isLoadingCategories}
                  required
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </SelectField>
                <NumberField label="Ціна" value={form.price} onChange={(value) => updateField("price", value)} required />
                <NumberField
                  label="Кількість на складі"
                  value={form.stockQuantity}
                  onChange={(value) => updateField("stockQuantity", value)}
                  required
                />
                <NumberField label="Рейтинг" value={form.rating} onChange={(value) => updateField("rating", value)} step="0.1" required />
                <SelectField
                  label="Складність"
                  value={form.difficulty}
                  onChange={(value) => handleDifficultyChange(value as ProductDifficulty)}
                  required
                >
                  <option value="EASY">Легка</option>
                  <option value="MEDIUM">Середня</option>
                  <option value="HARD">Висока</option>
                </SelectField>
                <TextField
                  label="Тема"
                  value={form.theme}
                  onChange={(value) => updateField("theme", value)}
                  required
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <CheckboxField
                  label="Показувати товар у каталозі"
                  checked={form.isActive}
                  onChange={(checked) => updateField("isActive", checked)}
                />
                <CheckboxField
                  label="Рекомендований товар"
                  checked={form.featured}
                  onChange={(checked) => updateField("featured", checked)}
                />
              </div>
            </section>

            <Separator />

            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Ігрові характеристики</h2>
              <div className="grid gap-4 md:grid-cols-4">
                <TextField label="Гравці" value={form.players} onChange={(value) => updateField("players", value)} placeholder="2-5" required />
                <NumberField label="Мін. гравців" value={form.minPlayers} onChange={(value) => updateField("minPlayers", value)} required />
                <NumberField label="Макс. гравців" value={form.maxPlayers} onChange={(value) => updateField("maxPlayers", value)} required />
                <TextField label="Вік" value={form.age} onChange={(value) => updateField("age", value)} placeholder="7+" required />
              </div>
              <TextField label="Час партії" value={form.playTime} onChange={(value) => updateField("playTime", value)} placeholder="35-45 хв" required />
            </section>

            <Separator />

            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Медіа і видавець</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="Головне зображення" value={form.image} onChange={(value) => updateField("image", value)} required />
                <TextField label="YouTube embed URL" value={form.youtubeEmbedUrl} onChange={(value) => updateField("youtubeEmbedUrl", value)} required />
                <TextField label="Видавець" value={form.publisher} onChange={(value) => updateField("publisher", value)} required />
                <TextField label="Мова" value={form.language} onChange={(value) => updateField("language", value)} required />
              </div>
              <TextareaField
                label="Галерея (кожен URL з нового рядка)"
                value={form.gallery}
                onChange={(value) => updateField("gallery", value)}
              />
              <TextField label="Текст у грі" value={form.textInGame} onChange={(value) => updateField("textInGame", value)} required />
            </section>

            <Separator />

            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Комплектація та доповнення</h2>
              <div className="grid gap-4 md:grid-cols-3">
                <TextareaField
                  label="Доповнення (з нового рядка)"
                  value={form.supplements}
                  onChange={(value) => updateField("supplements", value)}
                />
                <TextareaField
                  label="Аксесуари (з нового рядка)"
                  value={form.accessories}
                  onChange={(value) => updateField("accessories", value)}
                />
                <TextareaField
                  label="У коробці (з нового рядка)"
                  value={form.inBoxDetailed}
                  onChange={(value) => updateField("inBoxDetailed", value)}
                  required
                />
              </div>
            </section>

            {message ? <p className="rounded-xl bg-muted px-4 py-3 text-sm text-destructive">{message}</p> : null}

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl"
              disabled={isSubmitting || isLoadingCategories || categories.length === 0}
            >
              <PackagePlus className="size-5" />
              {isSubmitting ? "Створення товару..." : "Створити товар"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <Label className="space-y-2">
      <span>{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} />
    </Label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step = "1",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  step?: string;
  required?: boolean;
}) {
  return (
    <Label className="space-y-2">
      <span>{label}</span>
      <Input
        type="number"
        min="0"
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
      />
    </Label>
  );
}

function TextareaField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <Label className="space-y-2">
      <span>{label}</span>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} required={required} />
    </Label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  children,
  disabled,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <Label className="space-y-2">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={required}
        className="h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {children}
      </select>
    </Label>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Label className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-4 py-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 rounded border-input accent-amber-500"
      />
      <span>{label}</span>
    </Label>
  );
}

function PageStatus({ message, icon }: { message: string; icon?: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <p className="flex items-center gap-2 rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-medium text-muted-foreground">
        {icon ?? <PackagePlus className="size-5" />}
        {message}
      </p>
    </div>
  );
}

function buildProductPayload(form: ProductFormState): CreateProductDto {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    price: toNumber(form.price),
    rating: toNumber(form.rating),
    players: form.players.trim(),
    minPlayers: toNumber(form.minPlayers),
    maxPlayers: toNumber(form.maxPlayers),
    playTime: form.playTime.trim(),
    age: form.age.trim(),
    difficulty: form.difficulty,
    difficultyLabel: form.difficultyLabel,
    theme: form.theme.trim(),
    image: form.image.trim(),
    gallery: toList(form.gallery, form.image),
    shortDescription: form.shortDescription.trim(),
    description: form.description.trim(),
    featured: form.featured,
    supplements: toList(form.supplements),
    accessories: toList(form.accessories),
    publisher: form.publisher.trim(),
    language: form.language.trim(),
    textInGame: form.textInGame.trim(),
    inBoxDetailed: toList(form.inBoxDetailed),
    sku: form.sku.trim(),
    barcode: form.barcode.trim(),
    youtubeEmbedUrl: form.youtubeEmbedUrl.trim(),
    stockQuantity: toNumber(form.stockQuantity),
    isActive: form.isActive,
    categoryId: form.categoryId,
  };
}

function toNumber(value: string) {
  return Number(value || 0);
}

function toList(value: string, fallback?: string) {
  const items = value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  if (items.length > 0) {
    return items;
  }

  return fallback ? [fallback.trim()] : [];
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9а-яіїєґ]+/gi, "-")
    .replace(/^-+|-+$/g, "");
}
