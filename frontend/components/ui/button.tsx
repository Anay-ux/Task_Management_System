// components/ui/button.tsx

import React, { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/util";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "default" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = ({
  children,
  className,
  variant = "default",
  size = "md",
  ...props
}: ButtonProps) => {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200",

        size === "sm" && "h-9 px-4 text-sm",
        size === "md" && "h-11 px-5 text-sm",
        size === "lg" && "h-12 px-6 text-base",

        variant === "default" &&
          "bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-lg hover:scale-[1.02]",

        variant === "outline" &&
          "border border-gray-200 bg-white hover:bg-gray-50 text-gray-700",

        variant === "ghost" &&
          "hover:bg-gray-100 text-gray-600",

        variant === "danger" &&
          "bg-red-500 text-white hover:bg-red-600",

        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};