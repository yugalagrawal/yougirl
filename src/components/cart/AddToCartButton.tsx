"use client";

import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/Button";
import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | string;
    imageUrl?: string | null;
  };
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function AddToCartButton({ product, className, size = "md" }: AddToCartButtonProps) {
  const { addItem, openCart } = useCartStore();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      imageUrl: product.imageUrl ?? null,
    });

    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Button
      onClick={handleAdd}
      size={size}
      className={className}
      variant={added ? "secondary" : "primary"}
    >
      {added ? (
        <>
          <Check className="w-4 h-4" />
          Added!
        </>
      ) : (
        <>
          <ShoppingBag className="w-4 h-4" />
          Add to Bag
        </>
      )}
    </Button>
  );
}
