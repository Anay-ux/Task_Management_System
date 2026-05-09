// components/ui/card.tsx

import React, { ReactNode } from "react";
import { cn } from "@/lib/util";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card = ({ children, className }: CardProps) => {
  return (
    <div
      className={cn(
        "rounded-3xl bg-white border border-gray-100 shadow-[0_10px_30px_rgba(0,0,0,0.04)]",
        className
      )}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({
  children,
  className,
}: CardProps & { className?: string }) => {
  return (
    <div
      className={cn(
        "flex items-center justify-between p-6 border-b border-gray-100",
        className
      )}
    >
      {children}
    </div>
  );
};

export const CardContent = ({
  children,
  className,
}: CardProps & { className?: string }) => {
  return <div className={cn("p-6", className)}>{children}</div>;
};

export const CardTitle = ({ children }: CardProps) => {
  return (
    <h2 className="text-xl font-semibold text-gray-800">
      {children}
    </h2>
  );
};