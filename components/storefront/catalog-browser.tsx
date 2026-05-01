"use client";

import { SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductCard } from "@/components/storefront/product-card";
import { getApiErrorMessage, productsApi } from "@/lib/api";
import type { Category, Product, ProductDifficulty, ProductsSort } from "@/lib/types";

const allOption = "Усі";
const playerFilters = [allOption, "1-2", "3-4", "5+"];
const difficultyFilters = [allOption, "Легка", "Середня", "Висока"];
const sortOptions = ["Рекомендовані", "Спочатку дешевші", "Спочатку дорожчі", "За рейтингом"];

const difficultyMap: Record<string, ProductDifficulty | undefined> = {
  Легка: "EASY",
  Середня: "MEDIUM",
  Висока: "HARD",
};

const sortMap: Record<string, ProductsSort> = {
  Рекомендовані: "recommended",
  "Спочатку дешевші": "price_asc",
  "Спочатку дорожчі": "price_desc",
  "За рейтингом": "rating_desc",
};

export function CatalogBrowser({ categories }: { categories: Category[] }) {
  const [category, setCategory] = useState(allOption);
  const [players, setPlayers] = useState(allOption);
  const [difficulty, setDifficulty] = useState(allOption);
  const [sort, setSort] = useState("Рекомендовані");
  const [visibleProducts, setVisibleProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;
    const playerTarget = players === "5+" ? 5 : players === "3-4" ? 4 : players === "1-2" ? 2 : null;

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      setIsLoading(true);
      setError("");

      productsApi
        .getAll({
          category: category === allOption ? undefined : category,
          difficulty: difficultyMap[difficulty],
          players: playerTarget ?? undefined,
          sort: sortMap[sort],
          limit: 50,
        })
        .then((response) => {
          if (isActive) {
            setVisibleProducts(response.items);
          }
        })
        .catch((requestError: unknown) => {
          if (isActive) {
            setError(requestError instanceof Error ? requestError.message : getApiErrorMessage(500));
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoading(false);
          }
        });
      });

    return () => {
      isActive = false;
    };
  }, [category, difficulty, players, sort]);

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="size-5 text-amber-600" />
            Фільтри
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <FilterGroup label="Категорія">
            <FilterButton active={category === allOption} onClick={() => setCategory(allOption)}>
              Усі
            </FilterButton>
            {categories.map((item) => (
              <FilterButton
                key={item.id}
                active={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.name}
              </FilterButton>
            ))}
          </FilterGroup>
          <FilterGroup label="Гравці">
            {playerFilters.map((item) => (
              <FilterButton key={item} active={players === item} onClick={() => setPlayers(item)}>
                {item}
              </FilterButton>
            ))}
          </FilterGroup>
          <FilterGroup label="Складність">
            {difficultyFilters.map((item) => (
              <FilterButton
                key={item}
                active={difficulty === item}
                onClick={() => setDifficulty(item)}
              >
                {item}
              </FilterButton>
            ))}
          </FilterGroup>
        </CardContent>
      </Card>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="warm">{isLoading ? "Завантаження..." : `${visibleProducts.length} ігор`}</Badge>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight">
              Добірний каталог
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Сортування товарів">
            {sortOptions.map((item) => (
              <FilterButton key={item} active={sort === item} onClick={() => setSort(item)}>
                {item}
              </FilterButton>
            ))}
          </div>
        </div>

        {error ? (
          <Card>
            <CardContent className="p-5 text-sm text-destructive">{error}</CardContent>
          </Card>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold">{label}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      className="rounded-full"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
