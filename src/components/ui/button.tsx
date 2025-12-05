'use client';

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all duration-200",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-700 shadow-sm hover:shadow-md transition-all duration-200",
        outline:
          "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 transition-all duration-200",
        secondary:
          "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 shadow-sm hover:shadow-md transition-all duration-200",
        ghost: "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 transition-all duration-200",
        link: "text-emerald-700 underline-offset-4 hover:text-emerald-800 hover:underline transition-colors",
        gold: "bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-emerald-900 hover:from-gold-600 hover:via-gold-500 hover:to-gold-600 shadow-lg hover:shadow-gold-500/25 transition-all duration-300 border border-gold-300",
        silver: "bg-gradient-to-r from-gray-500 via-gray-400 to-gray-500 text-emerald-900 hover:from-gray-600 hover:via-gray-500 hover:to-gray-600 shadow-lg hover:shadow-gray-500/25 transition-all duration-300 border border-gray-300",
        platinum: "bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 text-emerald-900 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300 border border-emerald-300",
        premium: "bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 text-emerald-900 hover:from-gold-500 hover:via-gold-400 hover:to-gold-500 shadow-xl hover:shadow-emerald-500/30 transition-all duration-300 border border-gold-300",
        professional: "bg-emerald-800 text-white hover:bg-emerald-900 shadow-lg hover:shadow-emerald-500/25 transition-all duration-300",
        elegant: "bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 text-white hover:from-emerald-800 hover:via-emerald-700 hover:to-emerald-800 shadow-lg transition-all duration-300",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        xl: "h-12 rounded-md px-10 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Loading...
          </>
        ) : (
          children
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }