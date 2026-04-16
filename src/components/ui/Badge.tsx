import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full",
  {
    variants: {
      variant: {
        default: "bg-sand text-taupe",
        plum: "bg-plum text-white",
        blush: "bg-blush text-plum",
        sage: "bg-sage text-charcoal",
        outline: "border border-sand text-taupe",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
