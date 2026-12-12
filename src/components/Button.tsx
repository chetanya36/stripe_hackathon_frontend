import { ButtonHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  asChild?: boolean;
}

const variants = {
  primary: "bg-stripe-600 hover:bg-stripe-500 text-white",
  secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200",
  ghost: "hover:bg-gray-100 text-gray-600",
  danger: "bg-red-500 hover:bg-red-600 text-white",
};

const sizes = {
  sm: "py-2 px-4 text-sm",
  md: "py-3 px-6 text-base",
  lg: "py-4 px-8 text-lg",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ variant = "primary", size = "md", className, loading, asChild, ...props }, ref) => {
  if (asChild) {
    return (
      <span
        className={twMerge(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
      >
        {props.children}
      </span>
    );
  }

  return (
    <button
      ref={ref}
      disabled={loading}
      className={twMerge(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <span className="animate-spin mr-2"><svg className="w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg></span>}
      {props.children}
    </button>
  );
});

Button.displayName = "Button";

export { Button };
