import { useEffect, useState } from "react";
import { useUserList } from "@/features/users/hooks/useUserList";
import UserConversationRow from "@features/conversation/components/UserConversationRow";
import type { UserResponse } from "@/features/users/services/types/user";
import ConversationDetail from "@features/conversation/components/ConversationDetail";
import { conversationSocketService } from "@/features/conversation/services/conversationSocketService";
import type { UserPresenceStatus } from "@/features/conversation/services/conversationSocketService";

export default function ConversationList() {
    const { users, loading } = useUserList();
    const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
    const [presenceByUsername, setPresenceByUsername] = useState<Record<string, UserPresenceStatus>>({});

    useEffect(() => {
        const unsubscribePresence = conversationSocketService.subscribePresence((presenceMap) => {
            const nextPresence: Record<string, UserPresenceStatus> = {};
            for (const [username, status] of presenceMap.entries()) {
                nextPresence[username] = status;
            }
            setPresenceByUsername(nextPresence);
        });

        const token = localStorage.getItem("token");
        if (token) {
            void conversationSocketService.connect(token);
        }

        return () => {
            unsubscribePresence();
            void conversationSocketService.disconnect();
        };
    }, []);

    const selectedUserPresence = selectedUser
        ? (presenceByUsername[selectedUser.username.toLowerCase()]
            ?? (conversationSocketService.hasPresenceInitialized() ? "offline" : "unknown"))
        : "unknown";

    return (
        <div className="h-screen bg-white md:flex">
            {/* Sidebar: Lista de Usuarios */}
            <div className={`w-full border-r border-gray-200 flex flex-col md:w-1/3 ${selectedUser ? "hidden md:flex" : "flex"}`}>
                <div className="p-4 border-b">
                    <h1 className="text-lg font-semibold text-gray-900">Mensajes</h1>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-24">
                            <span className="text-sm text-gray-400 animate-pulse">Cargando usuarios...</span>
                        </div>
                    ) : (
                        users.map((user) => (
                            <UserConversationRow
                                key={user.id}
                                user={user}
                                selected={selectedUser?.id === user.id}
                                presenceStatus={presenceByUsername[user.username.toLowerCase()]
                                    ?? (conversationSocketService.hasPresenceInitialized() ? "offline" : "unknown")}
                                onSelect={setSelectedUser}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Main Content: Ventana de Chat */}
            <div className={`w-full flex-1 flex-col bg-gray-50 ${selectedUser ? "flex" : "hidden md:flex"}`}>
                {selectedUser ? (
                    <ConversationDetail
                        user={selectedUser}
                        userPresenceStatus={selectedUserPresence}
                        onBack={() => setSelectedUser(null)}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                        <p>Selecciona un usuario para comenzar a chatear</p>
                    </div>
                )}
            </div>
        </div>
    );
}
