interface PageWrapperProps {
    children: React.ReactNode;
    className?: string;
}

export default function PageWrapper({ children, className = "" }: PageWrapperProps) {
    return (
        <main className={`flex-1 overflow-y-auto bg-gray-50 p-6 ${className}`}>
            <div className="max-w-7xl mx-auto">
                {children}
            </div>
        </main>
    );
}