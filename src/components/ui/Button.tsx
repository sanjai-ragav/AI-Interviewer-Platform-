import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "accent";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2",
          {
            "bg-[#10B981] text-[#022C22] shadow hover:bg-[#10B981]/90": variant === "default",
            "border border-[rgba(255,255,255,0.1)] bg-transparent shadow-sm hover:bg-[rgba(255,255,255,0.1)] hover:text-white": variant === "outline",
            "hover:bg-[rgba(255,255,255,0.1)] hover:text-white": variant === "ghost",
            "bg-[#6610f2] text-white shadow hover:bg-[#6610f2]/90": variant === "accent",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
