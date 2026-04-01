type AlertVariant = "info" | "success" | "warning" | "danger";

interface AlertProps {
    variant?: AlertVariant;
    title?: string;
    children: React.ReactNode;
    onClose?: () => void;
    className?: string;
}

const CONFIG: Record<AlertVariant, {
    container: string;
    icon: React.ReactNode;
}> = {
    info: {
        container: "bg-blue-50 border-blue-200 text-blue-800",
        icon: (
            <svg className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd" />
            </svg>
        ),
    },
    success: {
        container: "bg-green-50 border-green-200 text-green-800",
        icon: (
            <svg className="w-4 h-4 text-green-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd" />
            </svg>
        ),
    },
    warning: {
        container: "bg-amber-50 border-amber-200 text-amber-800",
        icon: (
            <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd" />
            </svg>
        ),
    },
    danger: {
        container: "bg-red-50 border-red-200 text-red-800",
        icon: (
            <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd" />
            </svg>
        ),
    },
};

export default function Alert({
    variant = "info",
    title,
    children,
    onClose,
    className = "",
}: AlertProps) {
    const { container, icon } = CONFIG[variant];

    return (
        <div className={`flex gap-3 rounded-lg border px-4 py-3 text-sm ${container} ${className}`}>
            {icon}
            <div className="flex-1 min-w-0">
                {title && <p className="font-medium mb-0.5">{title}</p>}
                <div className="text-sm opacity-90">{children}</div>
            </div>
            {onClose && (
                <button
                    onClick={onClose}
                    className="shrink-0 opacity-60 hover:opacity-100 transition-opacity mt-0.5"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            )}
        </div>
    );
}