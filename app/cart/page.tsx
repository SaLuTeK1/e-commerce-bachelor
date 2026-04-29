import { CartContent } from "@/components/storefront/cart-content";
import { Badge } from "@/components/ui/badge";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <Badge variant="warm">Кошик</Badge>
        <h1 className="font-heading text-4xl font-black tracking-tight sm:text-5xl">
          Перевірте добірку перед покупкою.
        </h1>
        <p className="text-lg leading-8 text-muted-foreground">
          Змініть кількість товарів, перегляньте доставку й перейдіть до спрощеного оформлення.
        </p>
      </div>
      <CartContent />
    </div>
  );
}
