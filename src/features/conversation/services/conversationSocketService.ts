import { Client, type IMessage, type StompSubscription } from "@stomp/stompjs";
import type { MessageResponse } from "@/features/message/services/types/message";
import { createStompClient } from "@/ws/client/stompClient";

interface SocketMessagePayload {
    contenido: string;
}

export type ConversationEventType =
    | "CONVERSATION_UPDATED"
    | "CONVERSATION_DELETED"
    | "MESSAGE_CREATED"
    | "MESSAGE_UPDATED"
    | "MESSAGE_DELETED";

export interface ConversationEventPayload {
    eventType: ConversationEventType;
    conversationId: number;
    messageId?: number;
    title?: string | null;
    content?: string | null;
    timestamp?: string;
}

export type SocketConnectionStatus = "connecting" | "connected" | "reconnecting" | "disconnected";
export type UserPresenceStatus = "online" | "offline" | "unknown";

interface UserPresenceEventPayload {
    username: string;
    status?: "ONLINE" | "OFFLINE";
    connected?: boolean;
}

interface PresenceSnapshotPayload {
    onlineUsers?: string[];
}

class ConversationSocketService {
    private client: Client | null = null;
    private connectPromise: Promise<void> | null = null;
    private subscriptions = new Map<number, StompSubscription>();
    private eventSubscriptions = new Map<number, StompSubscription>();
    private presenceSubscription: StompSubscription | null = null;
    private presenceSnapshotSubscription: StompSubscription | null = null;
    private status: SocketConnectionStatus = "disconnected";
    private presenceInitialized = false;
    private presenceSnapshotReceived = false;
    private presenceBootstrapTimer: number | null = null;
    private presenceByUsername = new Map<string, UserPresenceStatus>();
    private statusListeners = new Set<(status: SocketConnectionStatus) => void>();
    private presenceListeners = new Set<(presence: Map<string, UserPresenceStatus>) => void>();

    private setStatus(status: SocketConnectionStatus) {
        if (this.status === status) return;
        this.status = status;
        for (const listener of this.statusListeners) {
            listener(status);
        }
    }

    getStatus() {
        return this.status;
    }

    private emitPresence() {
        const snapshot = new Map(this.presenceByUsername);
        for (const listener of this.presenceListeners) {
            listener(snapshot);
        }
    }

    private markPresenceInitialized() {
        if (this.presenceInitialized) return;
        this.presenceInitialized = true;
        this.emitPresence();
    }

    private clearPresenceBootstrapTimer() {
        if (this.presenceBootstrapTimer !== null) {
            window.clearTimeout(this.presenceBootstrapTimer);
            this.presenceBootstrapTimer = null;
        }
    }

    private schedulePresenceBootstrap() {
        this.clearPresenceBootstrapTimer();
        this.presenceBootstrapTimer = window.setTimeout(() => {
            this.markPresenceInitialized();
        }, 2000);
    }

    private updatePresence(payload: UserPresenceEventPayload) {
        if (!payload.username) return;

        const username = payload.username.toLowerCase();
        const status: UserPresenceStatus = payload.status
            ? (payload.status === "ONLINE" ? "online" : "offline")
            : payload.connected
                ? "online"
                : "offline";

        if (this.presenceByUsername.get(username) === status) {
            return;
        }

        this.presenceByUsername.set(username, status);
        this.markPresenceInitialized();
        this.emitPresence();
    }

    private ensurePresenceSubscription() {
        if (!this.client?.connected || this.presenceSubscription) {
            return;
        }

        this.presenceSubscription = this.client.subscribe("/topic/presencia", (frame: IMessage) => {
            try {
                const payload = JSON.parse(frame.body) as UserPresenceEventPayload;
                this.updatePresence(payload);
            } catch (error) {
                console.error("Evento de presencia invalido:", error);
            }
        });
    }

    private applyPresenceSnapshot(payload: PresenceSnapshotPayload) {
        const onlineUsers = (payload.onlineUsers ?? [])
            .filter((username) => typeof username === "string" && username.length > 0)
            .map((username) => username.toLowerCase());

        const nextPresence = new Map<string, UserPresenceStatus>();

        for (const username of this.presenceByUsername.keys()) {
            nextPresence.set(username, "offline");
        }

        for (const username of onlineUsers) {
            nextPresence.set(username, "online");
        }

        this.presenceSnapshotReceived = true;
        this.markPresenceInitialized();
        this.presenceByUsername = nextPresence;
        this.emitPresence();
    }

    private ensurePresenceSnapshotSubscription() {
        if (!this.client?.connected || this.presenceSnapshotSubscription) {
            return;
        }

        this.presenceSnapshotSubscription = this.client.subscribe("/user/queue/presencia/snapshot", (frame: IMessage) => {
            try {
                const payload = JSON.parse(frame.body) as PresenceSnapshotPayload;
                this.applyPresenceSnapshot(payload);
            } catch (error) {
                console.error("Snapshot de presencia invalido:", error);
            }
        });
    }

    hasPresenceInitialized() {
        return this.presenceSnapshotReceived;
    }

    getUserPresence(username: string): UserPresenceStatus {
        return this.presenceByUsername.get(username.toLowerCase()) ?? "unknown";
    }

    subscribePresence(listener: (presence: Map<string, UserPresenceStatus>) => void) {
        this.presenceListeners.add(listener);
        listener(new Map(this.presenceByUsername));

        return () => {
            this.presenceListeners.delete(listener);
        };
    }

    subscribeStatus(listener: (status: SocketConnectionStatus) => void) {
        this.statusListeners.add(listener);
        listener(this.status);

        return () => {
            this.statusListeners.delete(listener);
        };
    }

    async connect(token: string): Promise<void> {
        if (this.client?.connected) {
            return;
        }

        if (this.connectPromise) {
            return this.connectPromise;
        }

        this.setStatus(this.status === "disconnected" ? "connecting" : "reconnecting");

        const promise = new Promise<void>((resolve, reject) => {
            let client: Client;

            try {
                client = createStompClient(token, {
                onConnect: () => {
                    this.client = client;
                    this.setStatus("connected");
                    this.schedulePresenceBootstrap();
                    this.ensurePresenceSnapshotSubscription();
                    this.ensurePresenceSubscription();
                    resolve();
                },
                onStompError: (frame) => {
                    this.setStatus("reconnecting");
                    console.error("Error STOMP:", frame.headers.message || frame.body || "sin detalle");
                },
                onWebSocketError: () => {
                    this.setStatus("reconnecting");
                },
                onWebSocketClose: () => {
                    this.clearPresenceBootstrapTimer();
                    this.presenceSnapshotReceived = false;
                    this.presenceSubscription = null;
                    this.presenceSnapshotSubscription = null;
                    this.setStatus(client.active ? "reconnecting" : "disconnected");
                },
                onDisconnect: () => {
                    this.clearPresenceBootstrapTimer();
                    this.presenceSnapshotReceived = false;
                    this.presenceSubscription = null;
                    this.presenceSnapshotSubscription = null;
                    this.setStatus("disconnected");
                },
            });
            } catch (error) {
                this.setStatus("disconnected");
                reject(error instanceof Error ? error : new Error("No se pudo iniciar WebSocket"));
                return;
            }

            client.activate();
        }).finally(() => {
            this.connectPromise = null;
        });

        this.connectPromise = promise;

        return promise;
    }

    isConnected() {
        return Boolean(this.client?.connected);
    }

    subscribeToConversation(
        conversationId: number,
        onMessage: (message: MessageResponse) => void
    ) {
        if (!this.client?.connected) {
            throw new Error("WebSocket no conectado.");
        }

        this.subscriptions.get(conversationId)?.unsubscribe();

        const channelMode = (import.meta.env.VITE_WS_CHAT_CHANNEL as string | undefined)?.toLowerCase();
        const destination = channelMode === "topic"
            ? `/topic/conversacion/${conversationId}/mensajes`
            : `/user/queue/conversacion/${conversationId}/mensajes`;
        const subscription = this.client.subscribe(destination, (frame: IMessage) => {
            const parsed = JSON.parse(frame.body) as MessageResponse;
            onMessage(parsed);
        });

        this.subscriptions.set(conversationId, subscription);

        return () => {
            const activeSubscription = this.subscriptions.get(conversationId);
            activeSubscription?.unsubscribe();
            this.subscriptions.delete(conversationId);
        };
    }

    subscribeToConversationEvents(
        conversationId: number,
        onEvent: (event: ConversationEventPayload) => void
    ) {
        if (!this.client?.connected) {
            throw new Error("WebSocket no conectado.");
        }

        this.eventSubscriptions.get(conversationId)?.unsubscribe();

        const destination = `/user/queue/conversacion/${conversationId}/eventos`;
        const subscription = this.client.subscribe(destination, (frame: IMessage) => {
            const parsed = JSON.parse(frame.body) as ConversationEventPayload;
            onEvent(parsed);
        });

        this.eventSubscriptions.set(conversationId, subscription);

        return () => {
            const activeSubscription = this.eventSubscriptions.get(conversationId);
            activeSubscription?.unsubscribe();
            this.eventSubscriptions.delete(conversationId);
        };
    }

    sendMessage(conversationId: number, payload: SocketMessagePayload) {
        if (!this.client?.connected) {
            throw new Error("WebSocket no conectado.");
        }

        this.client.publish({
            destination: `/app/conversacion/${conversationId}/mensaje`,
            body: JSON.stringify(payload),
        });
    }

    async disconnect() {
        for (const subscription of this.subscriptions.values()) {
            subscription.unsubscribe();
        }
        this.subscriptions.clear();

        for (const subscription of this.eventSubscriptions.values()) {
            subscription.unsubscribe();
        }
        this.eventSubscriptions.clear();

        if (this.client) {
            await this.client.deactivate();
            this.client = null;
        }

        this.presenceSubscription = null;
        this.presenceSnapshotSubscription = null;
        this.clearPresenceBootstrapTimer();
        this.presenceSnapshotReceived = false;
        this.presenceInitialized = false;
        this.presenceByUsername.clear();
        this.emitPresence();
        this.setStatus("disconnected");
    }
}

export const conversationSocketService = new ConversationSocketService();
