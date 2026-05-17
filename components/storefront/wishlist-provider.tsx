"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/storefront/auth-provider";
import { wishlistApi } from "@/lib/api";
import type { Product, WishlistItem } from "@/lib/types";

interface WishlistContextValue {
  productIds: string[];
  items: WishlistItem[];
  isLoading: boolean;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isReady } = useAuth();
  const [productIds, setProductIds] = useState<string[]>([]);
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProductIds([]);
      setItems([]);
      return;
    }

    setIsLoading(true);

    try {
      const wishlist = await wishlistApi.getMine();
      setProductIds(wishlist.productIds);
      setItems(wishlist.items);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    let isActive = true;

    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      if (!isAuthenticated) {
        setProductIds([]);
        setItems([]);
        return;
      }

      setIsLoading(true);

      wishlistApi
        .getMine()
        .then((wishlist) => {
          if (isActive) {
            setProductIds(wishlist.productIds);
            setItems(wishlist.items);
          }
        })
        .catch(() => {
          if (isActive) {
            setProductIds([]);
            setItems([]);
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
  }, [isAuthenticated, isReady]);

  const isInWishlist = useCallback(
    (productId: string) => productIds.includes(productId),
    [productIds]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (productIds.includes(product.id)) {
        await wishlistApi.remove(product.id);
        setProductIds((current) => current.filter((productId) => productId !== product.id));
        setItems((current) => current.filter((item) => item.productId !== product.id));
        return;
      }

      const item = await wishlistApi.add({ productId: product.id });
      setProductIds((current) => (current.includes(product.id) ? current : [...current, product.id]));
      setItems((current) =>
        current.some((wishlistItem) => wishlistItem.productId === product.id)
          ? current
          : [...current, { ...item, product: item.product ?? product }]
      );
    },
    [productIds]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      productIds,
      items,
      isLoading,
      isInWishlist,
      toggleWishlist,
      refreshWishlist,
    }),
    [isInWishlist, isLoading, items, productIds, refreshWishlist, toggleWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }

  return context;
}
