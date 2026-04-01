interface SkeletonProps {
    className?: string;
    width?: string;
    height?: string;
}

// Bloque base animado
export function Skeleton({ className = "", width, height }: SkeletonProps) {
    return (
        <div
            className={`animate-pulse rounded-md bg-gray-100 ${className}`}
            style={{ width, height }}
        />
    );
}

// Preset: fila de tabla
export function SkeletonRow({ cols = 4 }: { cols?: number }) {
    return (
        <div className="flex items-center gap-4 py-3">
            <Skeleton className="w-8 h-8 rounded-full shrink-0" />
            {Array.from({ length: cols - 1 }).map((_, i) => (
                <Skeleton
                    key={i}
                    className="h-3 rounded"
                    width={`${Math.random() * 20 + 10}%`}
                />
            ))}
        </div>
    );
}

// Preset: card
export function SkeletonCard() {
    return (
        <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-2/3" />
        </div>
    );
}