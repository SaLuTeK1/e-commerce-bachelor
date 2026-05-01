import { CatalogBrowser } from "@/components/storefront/catalog-browser";
import { Badge } from "@/components/ui/badge";
import { categoriesApi } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const categories = await categoriesApi.getAll();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <Badge variant="warm">Каталог</Badge>
        <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
          Настільні ігри для будь-якого столу.
        </h1>
        <p className="text-lg leading-8 text-muted-foreground">
          Фільтруйте за категорією, кількістю гравців і складністю, а потім сортуйте добірку,
          щоб швидко знайти гру для наступного вечора.
        </p>
      </div>
      <CatalogBrowser categories={categories} />
    </div>
  );
}
