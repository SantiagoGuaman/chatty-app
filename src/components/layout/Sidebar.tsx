import { useState } from "react";
import { NavLink } from "react-router-dom";

interface NavItem {
    label: string;
    path: string;
    icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
    {
        label: "Conversaciones",
        path: "/conversations",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
    }
];

export default function Sidebar() {

    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem("sidebar-collapsed") === "true";
    });

    function toggleCollapsed() {
        setCollapsed((prev) => {
            localStorage.setItem("sidebar-collapsed", String(!prev));
            return !prev;
        });
    }


    return (
        <aside
            className={`
        flex flex-col h-screen bg-white border-r border-gray-100
        transition-all duration-300 ease-in-out
        ${collapsed ? "w-16" : "w-60"}
      `}
        >
            {/* Logo */}
            <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100">
                {!collapsed && (
                    <span className="text-sm font-semibold text-gray-900 tracking-tight">
                        Chatty
                    </span>
                )}
                <button
                    onClick={toggleCollapsed}
                    className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors ml-auto"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d={collapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7m8 14l-7-7 7-7"} />
                    </svg>
                </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
                {NAV_ITEMS.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
              ${isActive
                                ? "bg-gray-900 text-white"
                                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                            }
            `}
                    >
                        {item.icon}
                        {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}