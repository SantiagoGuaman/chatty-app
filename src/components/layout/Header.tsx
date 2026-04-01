import { useHeader } from "@/hooks/useHeader";
import { UserMenu } from "./UserHeader";

interface HeaderProps {
    title: string;
    subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
    const { user, initials, handleLogout } = useHeader();

    return (
        <header className="relative z-60 h-16 bg-white/90 backdrop-blur border-b border-slate-200/80 flex items-center justify-between px-4 sm:px-6 shrink-0">
            <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">{title}</h1>
                {subtitle && (
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
                )}
            </div>

            <div className="flex items-center gap-2">
                <div className="hidden sm:block w-px h-5 bg-slate-200 mx-1" />
                <UserMenu
                    user={user}
                    initials={initials}
                    onLogout={handleLogout}
                />
            </div>
        </header>
    );
}