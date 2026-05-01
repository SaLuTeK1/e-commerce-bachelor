import type { CartItem, Product } from "@/lib/types";

export const CART_STORAGE_KEY = "meeple-market-cart";

interface StoredCartItem {
  productId: string;
  quantity: number;
}

export const getStoredCart = (): StoredCartItem[] => {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]") as StoredCartItem[];
  } catch {
    return [];
  }
};

export const saveStoredCart = (items: CartItem[]) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify(
      items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }))
    )
  );
  window.dispatchEvent(new Event("cart-updated"));
};

export const hydrateCartItems = (products: Product[], storedItems: StoredCartItem[]) => {
  if (storedItems.length > 0) {
    return storedItems
      .map((storedItem) => {
        const product = products.find((item) => item.id === storedItem.productId);

        if (!product) {
          return null;
        }

        return {
          product,
          quantity: Math.max(1, storedItem.quantity),
        };
      })
      .filter((item): item is CartItem => Boolean(item));
  }

  return products.slice(0, 3).map((product, index) => ({
    product,
    quantity: index === 2 ? 2 : 1,
  }));
};

export const getStoredCartCount = () =>
  getStoredCart().reduce((total, item) => total + item.quantity, 0);
