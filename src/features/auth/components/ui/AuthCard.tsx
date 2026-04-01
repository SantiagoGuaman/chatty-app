interface AuthCardProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
    return (
        <div className="w-full max-w-md rounded-xs border border-white/60 bg-white/90 backdrop-blur-lg p-6 sm:p-8 shadow-[0_25px_60px_rgba(11,31,58,0.15)]">
            <div className="mb-7">
                <p className="text-[11px] tracking-[0.18em] uppercase font-semibold text-blue-500">Chatty App</p>
                <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">{title}</h1>
                <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            </div>
            {children}
        </div>
    );
}