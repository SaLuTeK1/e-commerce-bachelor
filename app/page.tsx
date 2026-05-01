import { ArrowRight, Compass, Crown, Sparkles, Users } from "lucide-react";
import Link from "next/link";

import { AiQuiz } from "@/components/storefront/ai-quiz";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { categoriesApi, productsApi } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featuredProductsResponse, categories] = await Promise.all([
    productsApi.getAll({ featured: true, sort: "recommended", limit: 4 }),
    categoriesApi.getAll(),
  ]);
  const featuredProducts = featuredProductsResponse.items;

  return (
    <div className="space-y-16 pb-16">
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.28),transparent_30rem),radial-gradient(circle_at_80%_0%,rgba(34,197,94,0.18),transparent_26rem)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center space-y-7">
            <Badge variant="warm" className="w-fit">
              Преміальний магазин настільних ігор
            </Badge>
            <div className="space-y-5">
              <h1 className="font-heading text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
                Настільні ігри для вечорів, які хочеться повторити.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-zinc-300">
                Обирайте українські локалізації, сімейні хіти, стратегічні бестселери й атмосферні
                пригоди у чистому сучасному каталозі.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full bg-amber-400 text-zinc-950 hover:bg-amber-300">
                <Link href="/catalog">
                  Перейти до каталогу <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="#consultant">Підібрати гру</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {featuredProducts.slice(0, 2).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Рекомендовані"
          title="Рекомендовані настільні ігри"
          description="Добірка популярних ігор з українськими описами, сильним оформленням і високою реіграбельністю."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Категорії"
          title="Знайдіть потрібний настрій партії"
          description="Обирайте за стилем гри: від сімейних вечорів до конкурентної стратегії та вечірок."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Card key={category.id} className="overflow-hidden transition-all hover:-translate-y-1 hover:border-amber-300">
              <CardContent className="space-y-4 p-5">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                  <CategoryIcon icon={category.icon} />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-bold">{category.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{category.description}</p>
                </div>
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/catalog">
                    Дивитися <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="consultant" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AiQuiz />
      </section>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl space-y-3">
      <Badge variant="outline">{eyebrow}</Badge>
      <h2 className="font-heading text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function CategoryIcon({ icon }: { icon: string }) {
  if (icon === "Crown") return <Crown className="size-6" />;
  if (icon === "Users") return <Users className="size-6" />;
  if (icon === "Compass") return <Compass className="size-6" />;
  return <Sparkles className="size-6" />;
}
