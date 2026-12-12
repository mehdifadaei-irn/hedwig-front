import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "accent" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-sm disabled:bg-primary/50",
  outline:
    "border border-primary/40 bg-white text-primary hover:border-primary hover:bg-primary-ghost",
  accent: "bg-accent text-primary hover:bg-[#efaf2e] shadow-sm",
  ghost: "text-primary hover:bg-primary-ghost",
  danger: "bg-sale-soft text-sale hover:bg-[#ffd9d3]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-xs rounded-lg",
  md: "h-11 px-5 text-sm rounded-xl",
  lg: "h-12 px-7 text-base rounded-xl",
};

export function buttonClass(
  variant: Variant = "primary",
  size: Size = "md",
  className = "",
) {
  return [
    "inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-200 disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
