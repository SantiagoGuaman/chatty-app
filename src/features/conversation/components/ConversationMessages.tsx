import { useEffect, useRef, useState } from "react";
import type { MessageResponse } from "@/features/message/services/types/message";
import { formatTime } from "@/utils/DateUtils";

interface ContextMenu {
    x: number;
    y: number;
    messageId: number;
    contenido: string;
}

interface Props {
    messages: MessageResponse[];
    loading: boolean;
    onDeleteMessage: (messageId: number) => void;
    onEditMessage: (messageId: number, newContenido: string) => void;
}

export function ConversationMessages({ messages, loading, onDeleteMessage, onEditMessage }: Props) {
    const scrollRef = useRef<HTMLElement>(null);
    const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValue, setEditValue] = useState("");
    const contextMenuRef = useRef<HTMLDivElement>(null);

    // Scroll al fondo con nuevos mensajes
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages]);

    // Cerrar context menu al hacer click fuera
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
                setContextMenu(null);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const handleContextMenu = (e: React.MouseEvent, msg: MessageResponse) => {
        if (!msg.esMio) return; // Solo mis mensajes
        e.preventDefault();
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            messageId: msg.id,
            contenido: msg.contenido,
        });
    };

    const handleEditStart = () => {
        if (!contextMenu) return;
        setEditingId(contextMenu.messageId);
        setEditValue(contextMenu.contenido);
        setContextMenu(null);
    };

    const handleEditSubmit = (messageId: number) => {
        const trimmed = editValue.trim();
        if (trimmed) onEditMessage(messageId, trimmed);
        setEditingId(null);
        setEditValue("");
    };

    const handleEditKeyDown = (e: React.KeyboardEvent, messageId: number) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleEditSubmit(messageId);
        }
        if (e.key === "Escape") {
            setEditingId(null);
            setEditValue("");
        }
    };

    const handleDelete = () => {
        if (!contextMenu) return;
        onDeleteMessage(contextMenu.messageId);
        setContextMenu(null);
    };

    return (
        <>
            <main ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-4">
                {loading && (
                    <div className="flex justify-center items-center h-full">
                        <span className="text-gray-400 text-sm animate-pulse">
                            Cargando mensajes...
                        </span>
                    </div>
                )}

                {!loading && messages.length === 0 && (
                    <div className="flex justify-center items-center h-full">
                        <p className="text-gray-400 text-sm">
                            No hay mensajes aún. ¡Sé el primero en escribir!
                        </p>
                    </div>
                )}

                {!loading && messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.esMio ? "justify-end" : "justify-start"}`}
                        onContextMenu={(e) => handleContextMenu(e, msg)}
                    >
                        {msg.esMio ? (
                            <div className="bg-blue-600 p-3 rounded-2xl rounded-tr-none shadow-md max-w-[85%] sm:max-w-[70%] min-w-0 select-none cursor-context-menu">
                                {editingId === msg.id ? (
                                    <textarea
                                        autoFocus
                                        value={editValue}
                                        onChange={(e) => setEditValue(e.target.value)}
                                        onKeyDown={(e) => handleEditKeyDown(e, msg.id)}
                                        onBlur={() => handleEditSubmit(msg.id)}
                                        className="text-sm text-white bg-blue-700 rounded-lg p-1 w-full resize-none outline-none"
                                        rows={2}
                                    />
                                ) : (
                                    <p className="text-sm text-white whitespace-pre-wrap wrap-anywhere">{msg.contenido}</p>
                                )}
                                <div className="flex items-center justify-end gap-1 mt-1">
                                    <span className="text-[10px] text-blue-100">
                                        {formatTime(msg.fechaEnvio)}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm max-w-[85%] sm:max-w-[70%] min-w-0 border border-gray-100">
                                <p className="text-sm text-gray-800 whitespace-pre-wrap wrap-anywhere">{msg.contenido}</p>
                                <span className="text-[10px] text-gray-400 block mt-1">
                                    {formatTime(msg.fechaEnvio)}
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </main>

            {/* Context Menu */}
            {contextMenu && (
                <div
                    ref={contextMenuRef}
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                    className="fixed z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden min-w-37.5"
                >
                    <button
                        onClick={handleEditStart}
                        className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Editar mensaje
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
                        Eliminar mensaje
                    </button>
                </div>
            )}
        </>
    );
}