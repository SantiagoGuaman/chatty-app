import { Link } from "react-router-dom";

interface LinkRefProps {
    label: string;
    linkText: string;
    to: string;
}

export function LinkRef({ label, linkText, to }: LinkRefProps) {
    return (
        <p className="text-center text-xs text-gray-400 mt-2">
            {label}{" "}
            <Link to={to} className="text-gray-900 font-medium hover:underline">
                {linkText}
            </Link>
        </p>
    );
}