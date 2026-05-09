// components/ui/input.tsx

import React, { InputHTMLAttributes } from "react";
import { cn } from "@/lib/util";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

export const Input = ({
  className,
  ...props
}: InputProps) => {
  return (
    <input
      {...props}
      className={cn(
        "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none transition-all",
        "focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100",
        className
      )}
    />
  );
};