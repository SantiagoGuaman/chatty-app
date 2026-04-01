import { useState, useRef, useEffect } from "react";
import type { SessionUser } from "@/utils/session";

interface Props {
    user: SessionUser | null;
    initials: string;
    onLogout: () => void;
}

export function UserMenu({ user, initials, onLogout }: Props) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        setOpen(false);
        onLogout();
    };

    return (
        <div className="relative" ref={menuRef}>
            {/* Avatar trigger */}
            <button
                onClick={() => setOpen((prev) => !prev)}
                className="w-8 h-8 rounded-full bg-linear-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xs font-semibold hover:ring-2 hover:ring-blue-200 transition-all"
                title="Mi cuenta"
            >
                {initials}
            </button>

            {/* Dropdown */}
            {open && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xs shadow-xl z-50 overflow-hidden">
                    {/* Info del usuario */}
                    <div className="px-4 py-3 border-b border-slate-100 bg-linear-to-r from-slate-50 to-white">
                        {/* Avatar grande */}
                        <div className="flex items-center gap-3 mb-1">
                            <div className="w-9 h-9 rounded-full bg-linear-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                                {initials}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate">
                                    {user ? `${user.name} ${user.lastname}` : "—"}
                                </p>
                                <p className="text-xs text-gray-400 truncate">
                                    @{user?.username ?? "—"}
                                </p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 truncate mt-1 pl-0">
                            {user?.email ?? "—"}
                        </p>
                    </div>

                    {/* Acciones */}
                    <div className="py-1">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Cerrar sesión
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}