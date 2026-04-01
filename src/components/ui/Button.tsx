import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: Size;
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const VARIANTS: Record<Variant, string> = {
    primary: "bg-gray-900 text-white hover:bg-gray-700 disabled:bg-gray-300",
    secondary: "bg-white text-gray-900 border border-gray-200 hover:bg-gray-50 disabled:text-gray-300 disabled:border-gray-100",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900 disabled:text-gray-300",
    destructive: "bg-red-500 text-white hover:bg-red-600 disabled:bg-red-200",
};

const SIZES: Record<Size, string> = {
    sm: "h-8  px-3 text-xs gap-1.5",
    md: "h-9  px-4 text-sm gap-2",
    lg: "h-11 px-5 text-sm gap-2",
};

export default function Button({
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    leftIcon,
    rightIcon,
    disabled,
    children,
    className = "",
    ...props
}: ButtonProps) {
    return (
        <button
            disabled={disabled || loading}
            className={`
        inline-flex items-center justify-center rounded-xs font-medium
        transition-colors cursor-pointer
        disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${SIZES[size]} ${className}
      `}
            {...props}
        >
            {loading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
            ) : leftIcon}
            {children}
            {!loading && rightIcon}
        </button>
    );
}