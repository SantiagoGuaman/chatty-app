type SpinnerSize = "sm" | "md" | "lg";
type SpinnerVariant = "default" | "white";

interface SpinnerProps {
    size?: SpinnerSize;
    variant?: SpinnerVariant;
    label?: string;
    className?: string;
}

const SIZES: Record<SpinnerSize, string> = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
};

const COLORS: Record<SpinnerVariant, string> = {
    default: "text-gray-900",
    white: "text-white",
};

export default function Spinner({
    size = "md",
    variant = "default",
    label,
    className = "",
}: SpinnerProps) {
    return (
        <div className={`inline-flex items-center gap-2 ${className}`} role="status">
            <svg
                className={`animate-spin ${SIZES[size]} ${COLORS[variant]}`}
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
            >
                <circle className="opacity-25" cx="12" cy="12" r="10"
                    stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {label && (
                <span className={`text-sm ${COLORS[variant]}`}>{label}</span>
            )}
            <span className="sr-only">{label ?? "Cargando..."}</span>
        </div>
    );
}