import { useState, useRef, useEffect } from "react";
import type { UserResponse } from "@/features/users/services/types/user";
import type { ConversationSummaryResponse } from "../services/types/conversation";
import type { SocketConnectionStatus } from "../services/conversationSocketService";
import type { UserPresenceStatus } from "../services/conversationSocketService";
import { Modal } from "@/components/ui";

interface Props {
    user: UserResponse;
    onBack?: () => void;
    onDeleteConversation: () => void;
    aiSummary: ConversationSummaryResponse | null;
    aiSummaryLoading: boolean;
    aiSummaryError: string | null;
    socketStatus: SocketConnectionStatus;
    userPresenceStatus: UserPresenceStatus;
    onLoadSummary: () => void;
}

export function ConversationHeader({
    user,
    onBack,
    onDeleteConversation,
    aiSummary,
    aiSummaryLoading,
    aiSummaryError,
    socketStatus,
    userPresenceStatus,
    onLoadSummary,
}: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [summaryOpen, setSummaryOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleDelete = () => {
        setMenuOpen(false);
        onDeleteConversation();
    };

    const handleOpenSummary = () => {
        setMenuOpen(false);
        setSummaryOpen(true);
        onLoadSummary();
    };

    const SOCKET_STATUS_LABELS: Record<SocketConnectionStatus, string> = {
        connecting: "Socket conectando",
        connected: "Socket conectado",
        reconnecting: "Socket reintentando",
        disconnected: "Socket desconectado",
    };

    const SOCKET_STATUS_STYLES: Record<SocketConnectionStatus, string> = {
        connecting: "bg-blue-100 text-blue-700",
        connected: "bg-green-100 text-green-700",
        reconnecting: "bg-amber-100 text-amber-700",
        disconnected: "bg-gray-100 text-gray-600",
    };

    const SOCKET_DOT_STYLES: Record<SocketConnectionStatus, string> = {
        connecting: "bg-blue-500",
        connected: "bg-green-500",
        reconnecting: "bg-amber-500",
        disconnected: "bg-gray-400",
    };

    const USER_PRESENCE_LABELS: Record<UserPresenceStatus, string> = {
        online: "Usuario en linea",
        offline: "Usuario desconectado",
        unknown: "Usuario sin estado",
    };

    const USER_PRESENCE_STYLES: Record<UserPresenceStatus, string> = {
        online: "bg-green-50 text-green-700",
        offline: "bg-gray-100 text-gray-600",
        unknown: "bg-gray-50 text-gray-500",
    };

    const USER_PRESENCE_DOT_STYLES: Record<UserPresenceStatus, string> = {
        online: "bg-green-500",
        offline: "bg-gray-400",
        unknown: "bg-gray-300",
    };

    return (
        <>
            <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm">
                <div className="flex items-center">
                    {onBack && (
                        <button
                            type="button"
                            onClick={onBack}
                            className="mr-2 p-2 rounded-full hover:bg-gray-100 text-gray-600 md:hidden"
                            aria-label="Volver a lista de conversaciones"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                    )}
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                        {user.nombre.charAt(0)}
                    </div>
                    <div className="ml-3">
                        <h2 className="text-sm font-bold text-gray-900">
                            {user.nombre + " " + user.apellido}
                        </h2>
                        <div className="flex flex-wrap gap-1.5 mt-0.5">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${USER_PRESENCE_STYLES[userPresenceStatus]}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${USER_PRESENCE_DOT_STYLES[userPresenceStatus]}`} />
                                {USER_PRESENCE_LABELS[userPresenceStatus]}
                            </span>
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${SOCKET_STATUS_STYLES[socketStatus]}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${SOCKET_DOT_STYLES[socketStatus]}`} />
                                {SOCKET_STATUS_LABELS[socketStatus]}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Menú de opciones */}
                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setMenuOpen((prev) => !prev)}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
                        aria-label="Opciones"
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <circle cx="12" cy="5" r="1.5" />
                            <circle cx="12" cy="12" r="1.5" />
                            <circle cx="12" cy="19" r="1.5" />
                        </svg>
                    </button>

                    {menuOpen && (
                        <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg z-40 overflow-hidden">
                            <button
                                onClick={handleOpenSummary}
                                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h6m-6 4h10M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
                                </svg>
                                Ver resumen IA
                            </button>
                            <div className="h-px bg-gray-100" />
                            <button
                                onClick={handleDelete}
                                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Eliminar conversación
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <Modal
                open={summaryOpen}
                onClose={() => setSummaryOpen(false)}
                title="Resumen IA"
                description="Resumen automático de la conversación"
                size="lg"
            >
                {aiSummaryLoading && (
                    <p className="text-sm text-gray-500 animate-pulse">Generando resumen...</p>
                )}

                {!aiSummaryLoading && aiSummaryError && (
                    <p className="text-sm text-red-500">{aiSummaryError}</p>
                )}

                {!aiSummaryLoading && !aiSummaryError && !aiSummary && (
                    <p className="text-sm text-gray-500">No hay resumen disponible todavía.</p>
                )}

                {!aiSummaryLoading && aiSummary && (
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-gray-900">{aiSummary.titulo}</h3>
                        <p className="text-sm text-gray-700 whitespace-pre-line">{aiSummary.resumen}</p>
                        <button
                            type="button"
                            className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium"
                        >
                            {aiSummary.generadoPorIA ? "Generado por IA" : "Generado por sistema"}
                        </button>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                            <div className="rounded-lg border border-gray-200 px-3 py-2">
                                <p className="text-[11px] text-gray-500">Mensajes</p>
                                <p className="text-sm font-semibold text-gray-900">{aiSummary.totalMensajes}</p>
                            </div>
                            <div className="rounded-lg border border-gray-200 px-3 py-2">
                                <p className="text-[11px] text-gray-500">Participantes</p>
                                <p className="text-sm font-semibold text-gray-900">{aiSummary.totalParticipantes}</p>
                            </div>
                            <div className="rounded-lg border border-gray-200 px-3 py-2">
                                <p className="text-[11px] text-gray-500">Ultimo mensaje</p>
                                <p className="text-sm font-semibold text-gray-900">{new Date(aiSummary.ultimoMensajeEnviadoEn).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </>
    );
}