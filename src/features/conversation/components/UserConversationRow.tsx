import type { UserResponse } from "@/features/users/services/types/user";
import type { UserPresenceStatus } from "@/features/conversation/services/conversationSocketService";

interface Props {
    user: UserResponse;
    presenceStatus: UserPresenceStatus;
    selected?: boolean;
    onSelect: (user: UserResponse) => void;
}

export default function UserConversationRow({ user, presenceStatus, selected, onSelect }: Props) {
    const PRESENCE_LABELS: Record<UserPresenceStatus, string> = {
        online: "En linea",
        offline: "Desconectado",
        unknown: "Sin estado",
    };

    const PRESENCE_DOT_STYLES: Record<UserPresenceStatus, string> = {
        online: "bg-green-500",
        offline: "bg-gray-400",
        unknown: "bg-gray-300",
    };

    return (
        <button
            onClick={() => onSelect(user)}
            className={`flex items-center gap-3 px-4 py-3 w-full hover:bg-gray-50 transition-colors text-left
                ${selected ? "bg-gray-50 border-r-2 border-gray-900" : ""}`}
        >
            <div className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-white text-xs font-medium shrink-0">
                {user.nombre[0]}{user.apellido[0]}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                    {user.nombre} {user.apellido}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 truncate">
                    <span>@{user.username}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${PRESENCE_DOT_STYLES[presenceStatus]}`} />
                    <span>{PRESENCE_LABELS[presenceStatus]}</span>
                </div>
            </div>
        </button>
    );
}