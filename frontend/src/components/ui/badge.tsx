import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-3 py-1 text-xs font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-primary/30 bg-primary/20 text-primary-foreground backdrop-blur-sm hover:bg-primary/30",
        secondary:
          "border-white/20 bg-white/10 text-foreground backdrop-blur-sm hover:bg-white/20",
        destructive:
          "border-red-500/30 bg-red-500/20 text-red-200 backdrop-blur-sm hover:bg-red-500/30",
        outline: 
          "border-white/30 bg-transparent text-foreground backdrop-blur-sm hover:bg-white/10",
        success:
          "border-green-500/30 bg-green-500/20 text-green-200 backdrop-blur-sm hover:bg-green-500/30",
        warning:
          "border-yellow-500/30 bg-yellow-500/20 text-yellow-200 backdrop-blur-sm hover:bg-yellow-500/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }