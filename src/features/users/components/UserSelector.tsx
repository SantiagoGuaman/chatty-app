import { useUserList } from "@features/users/hooks/useUserList";
import type { UserResponse } from "@features/users/services/types/user";

interface UserSelectorProps {
    value: number | null;
    onChange: (user: UserResponse) => void;
    error?: string;
}

export function UserSelector({ value, onChange, error }: UserSelectorProps) {
    const { users, loading } = useUserList();

    return (
        <div className="flex flex-col gap-1.5 w-full">
            <label className="text-sm font-medium text-gray-700">
                Usuario
            </label>

            <select
                value={value ?? ""}
                onChange={(e) => {
                    const selected = users.find((u) => u.id === Number(e.target.value));
                    if (selected) onChange(selected);
                }}
                disabled={loading}
                className={`
                    w-full h-9 rounded-lg border bg-white text-sm text-gray-900
                    outline-none transition-colors px-3
                    disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
                    ${error
                        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
                    }
                `}
            >
                <option value="" disabled>
                    {loading ? "Cargando..." : "Seleccionar usuario"}
                </option>
                {users.map((user) => (
                    <option key={user.id} value={user.id}>
                        {`${user.username} - ${user.nombre} ${user.apellido}`}
                    </option>
                ))}
            </select>

            {error && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
}