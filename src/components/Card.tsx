import { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

const Card = ({ className, ...props }: CardProps) => {
  return (
    <div
      {...props}
      className={twMerge("bg-white rounded-xl border border-gray-100 shadow-sm p-6", className)}
    />
  );
};

export { Card };
