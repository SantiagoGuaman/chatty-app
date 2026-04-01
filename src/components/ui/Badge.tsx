type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";
type BadgeSize = "sm" | "md";

interface BadgeProps {
    variant?: BadgeVariant;
    size?: BadgeSize;
    dot?: boolean;
    children: React.ReactNode;
    className?: string;
}

const VARIANTS: Record<BadgeVariant, string> = {
    default: "bg-gray-100  text-gray-700",
    success: "bg-green-100 text-green-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100   text-red-700",
    info: "bg-blue-100  text-blue-700",
};

const DOT_COLORS: Record<BadgeVariant, string> = {
    default: "bg-gray-400",
    success: "bg-green-500",
    warning: "bg-amber-500",
    danger: "bg-red-500",
    info: "bg-blue-500",
};

const SIZES: Record<BadgeSize, string> = {
    sm: "text-xs px-2   py-0.5",
    md: "text-xs px-2.5 py-1",
};

export default function Badge({
    variant = "default",
    size = "md",
    dot = false,
    children,
    className = "",
}: BadgeProps) {
    return (
        <span className={`
      inline-flex items-center gap-1.5 rounded-full font-medium
      ${VARIANTS[variant]} ${SIZES[size]} ${className}
    `}>
            {dot && (
                <span className={`w-1.5 h-1.5 rounded-full ${DOT_COLORS[variant]}`} />
            )}
            {children}
        </span>
    );
}