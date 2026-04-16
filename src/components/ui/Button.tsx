"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { forwardRef } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-plum text-white hover:bg-plum-light active:scale-[0.98] shadow-sm",
        secondary:
          "bg-sand text-charcoal hover:bg-blush active:scale-[0.98]",
        outline:
          "border-2 border-plum text-plum hover:bg-plum hover:text-white active:scale-[0.98]",
        ghost:
          "text-taupe hover:text-plum hover:bg-sand active:scale-[0.98]",
        link:
          "text-plum underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "text-sm px-4 py-2 rounded-lg",
        md: "text-base px-6 py-3 rounded-xl",
        lg: "text-lg px-8 py-4 rounded-xl",
        icon: "w-10 h-10 rounded-xl p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
