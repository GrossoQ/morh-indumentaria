// components/ui/button.tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-label transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mimo-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-mimo-primary-dark dark:focus-visible:ring-offset-mimo-background-dark",
          {
            // Primary
            "bg-mimo-primary text-mimo-on-primary hover:opacity-90 dark:bg-mimo-primary-dark dark:text-mimo-on-primary-dark":
              variant === "primary",
            // Secondary
            "bg-mimo-secondary text-mimo-on-secondary hover:opacity-90 dark:bg-mimo-secondary-dark dark:text-mimo-on-secondary-dark":
              variant === "secondary",
            // Outline
            "border border-mimo-outline-variant bg-mimo-surface-container-lowest text-mimo-on-surface hover:bg-mimo-surface-container-low dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark":
              variant === "outline",
            // Ghost
            "text-mimo-on-surface hover:bg-mimo-surface-container-low dark:text-mimo-on-surface-dark dark:hover:bg-mimo-surface-container-low-dark":
              variant === "ghost",
            "h-8 px-3 text-label-sm": size === "sm",
            "h-11 px-5 text-label-lg": size === "md",
            "h-12 px-6 text-label-lg": size === "lg",
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";