import { Outlet } from "react-router-dom";

export default function AuthLayout() {
    return (
        <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-slate-950">
            <div
                className="absolute inset-0 opacity-70"
                style={{
                    background:
                        "radial-gradient(circle at 15% 20%, rgba(56,189,248,0.45), transparent 35%), radial-gradient(circle at 80% 10%, rgba(59,130,246,0.35), transparent 38%), radial-gradient(circle at 50% 80%, rgba(14,165,233,0.2), transparent 45%), linear-gradient(120deg, #020617 0%, #0f172a 55%, #082f49 100%)",
                }}
            />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl" />
            <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="relative z-10 w-full flex justify-center">
                <Outlet />
            </div>
        </div>
    );
}