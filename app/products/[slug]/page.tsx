import {
  Clock,
  CreditCard,
  Mail,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductTabs } from "@/components/storefront/product-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, products } from "@/lib/mockData";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = products
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="space-y-8">
          <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
            <ProductGallery images={product.gallery} name={product.name} />

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="warm">{product.category}</Badge>
                  <Badge variant="outline">{product.difficulty}</Badge>
                  <Badge variant="outline">{product.theme}</Badge>
                </div>
                <div>
                  <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
                    {product.name}
                  </h1>
                  <p className="mt-4 text-lg leading-8 text-muted-foreground">
                    {product.shortDescription}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <span className="flex items-center gap-2 text-amber-600">
                    <Star className="size-5 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{product.rating}</span>
                    <span className="text-muted-foreground">оцінка покупців</span>
                  </span>
                  <span className="text-muted-foreground">Артикул: {product.sku}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Spec icon={<Users className="size-5" />} label="Гравці" value={product.players} />
                <Spec icon={<Clock className="size-5" />} label="Час" value={product.playTime} />
                <Spec icon={<ShieldCheck className="size-5" />} label="Вік" value={product.age} />
              </div>

              <ProductTabs product={product} />
            </div>
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Відеоогляд гри</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="aspect-video bg-zinc-950">
                <iframe
                  src={product.youtubeEmbedUrl}
                  title={`Відеоогляд ${product.name}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
          <Card className="border-amber-300/50 shadow-xl">
            <CardContent className="space-y-5 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Ціна</p>
                  <p className="font-heading text-4xl font-black">{formatCurrency(product.price)}</p>
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700">
                  Є в наявності
                </Badge>
              </div>
              <div className="space-y-3">
                <Button size="lg" className="h-12 w-full rounded-xl">
                  <ShoppingBag className="size-5" />
                  Додати в кошик
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full rounded-xl border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100"
                >
                  <PackageCheck className="size-5" />
                  Замовити швидко
                </Button>
              </div>
              <Separator />
              <div className="grid gap-3 text-sm text-muted-foreground">
                <p className="flex items-center gap-2">
                  <PackageCheck className="size-4 text-amber-600" /> Комплектація перевіряється
                  перед відправкою
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-amber-600" /> Офіційна українська локалізація
                </p>
              </div>
            </CardContent>
          </Card>

          <DeliveryInfo />
          <SocialShare productName={product.name} />
        </aside>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <Badge variant="outline">Ще з категорії «{product.category}»</Badge>
              <h2 className="mt-3 font-heading text-3xl font-black tracking-tight">
                Схожі настільні ігри
              </h2>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/catalog">До каталогу</Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="space-y-2 p-4">
        <span className="text-amber-600">{icon}</span>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
        <p className="font-heading text-lg font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function DeliveryInfo() {
  const items = [
    {
      icon: <Truck className="size-5" />,
      title: "Доставка",
      text: "Нова пошта або кур'єр по Україні. Відправка протягом 1-2 днів.",
    },
    {
      icon: <CreditCard className="size-5" />,
      title: "Оплата",
      text: "Карткою онлайн, післяплата або безготівковий рахунок.",
    },
    {
      icon: <ShieldCheck className="size-5" />,
      title: "Гарантія",
      text: "14 днів на повернення та допомога з браком компонентів.",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Доставка, оплата і гарантія</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div key={item.title} className="flex gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              {item.icon}
            </span>
            <div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.text}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function SocialShare({ productName }: { productName: string }) {
  const shareItems = [
    { label: "Telegram", icon: <MessageCircle className="size-4" /> },
    { label: "Email", icon: <Mail className="size-4" /> },
    { label: "Messenger", icon: <MessageCircle className="size-4" /> },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Поділитися</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Порадьте «{productName}» друзям або збережіть посилання для наступної покупки.
        </p>
        <div className="grid grid-cols-3 gap-2">
          {shareItems.map((item) => (
            <Button key={item.label} type="button" variant="outline" className="rounded-xl">
              {item.icon}
              <span className="sr-only">{item.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
