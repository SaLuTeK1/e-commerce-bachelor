import { Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Product } from "@/lib/types";

interface ProductTabsProps {
  product: Product;
}

export function ProductTabs({ product }: ProductTabsProps) {
  const characteristics = [
    ["Видавець", product.publisher],
    ["Мова", product.language],
    ["Текст у грі", product.textInGame],
    ["Категорія", product.category.name],
    ["Тематика", product.theme],
    ["Кількість гравців", product.players],
    ["Час партії", product.playTime],
    ["Вік", product.age],
    ["Складність", product.difficultyLabel],
    ["Артикул", product.sku],
    ["Штрихкод", product.barcode],
    ["Рейтинг", `${product.rating} / 5`],
    ["Доповнення", product.supplements.join(", ")],
    ["Аксесуари", product.accessories.join(", ")],
  ];

  return (
    <Tabs defaultValue="description">
      <TabsList>
        <TabsTrigger value="description">Опис</TabsTrigger>
        <TabsTrigger value="characteristics">Характеристики</TabsTrigger>
        <TabsTrigger value="box">В коробці</TabsTrigger>
        <TabsTrigger value="reviews">Відгуки</TabsTrigger>
      </TabsList>

      <TabsContent value="description">
        <Card>
          <CardContent className="space-y-4 p-5 text-muted-foreground">
            <p className="leading-8">{product.description}</p>
            <p className="leading-8">
              Гра добре підходить для подарунка, сімейного вечора або регулярних партій з друзями.
              Компоненти підібрані так, щоб швидко розкласти гру й одразу перейти до головного:
              живого спілкування за столом.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="characteristics">
        <Card>
          <CardContent className="grid gap-0 p-0 sm:grid-cols-2">
            {characteristics.map(([label, value]) => (
              <div
                key={label}
                className="border-b border-border/70 p-4 last:border-b-0 sm:odd:border-r"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {label}
                </p>
                <p className="mt-2 font-medium leading-6">{value}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="box">
        <Card>
          <CardContent className="space-y-5 p-5">
            <div>
              <h3 className="font-heading text-xl font-bold">Комплектація</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {product.inBoxDetailed.map((item) => (
                  <li key={item} className="rounded-xl border border-border/70 bg-muted/40 p-3 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <ListBlock title="Сумісні доповнення" items={product.supplements} />
              <ListBlock title="Рекомендовані аксесуари" items={product.accessories} />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reviews">
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-2">
              <Star className="size-5 fill-amber-400 text-amber-400" />
              <span className="font-heading text-2xl font-black">{product.rating}</span>
              <span className="text-sm text-muted-foreground">середня оцінка покупців</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <ReviewCard
                name="Олена"
                text="Швидко пояснили правила дітям, а партія вийшла дуже динамічною. Компоненти виглядають акуратно."
              />
              <ReviewCard
                name="Андрій"
                text="Гарна локалізація українською і зрозумілий довідник. Для сімейного вечора саме те."
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border/70 p-4">
      <h4 className="font-semibold">{title}</h4>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <Badge key={item} variant="outline">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function ReviewCard({ name, text }: { name: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{name}</p>
        <div className="flex text-amber-400" aria-label="5 зірок">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="size-4 fill-current" />
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{text}</p>
    </div>
  );
}
