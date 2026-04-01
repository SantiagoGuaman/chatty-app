import { Client, ReconnectionTimeMode, type StompConfig } from "@stomp/stompjs";

const DEFAULT_RECONNECT_DELAY_MS = 1000;
const DEFAULT_MAX_RECONNECT_DELAY_MS = 30000;

function parseDelay(value: string | undefined, fallback: number) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return fallback;
    }
    return parsed;
}

function resolveWsBrokerUrl() {
    const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

    if (!apiUrl) {
        throw new Error("VITE_API_URL no esta configurado.");
    }

    const normalizedApiUrl = apiUrl.replace(/\/+$/, "");
    const wsBase = normalizedApiUrl.replace(/^http/i, "ws");

    return `${wsBase}/ws`;
}

export function createStompClient(token: string, config: Partial<StompConfig> = {}) {
    const reconnectDelay = parseDelay(import.meta.env.VITE_WS_RECONNECT_DELAY_MS as string | undefined, DEFAULT_RECONNECT_DELAY_MS);
    const maxReconnectDelay = parseDelay(import.meta.env.VITE_WS_MAX_RECONNECT_DELAY_MS as string | undefined, DEFAULT_MAX_RECONNECT_DELAY_MS);

    return new Client({
        brokerURL: resolveWsBrokerUrl(),
        reconnectDelay,
        maxReconnectDelay,
        reconnectTimeMode: ReconnectionTimeMode.EXPONENTIAL,
        connectHeaders: {
            Authorization: `Bearer ${token}`,
        },
        debug: () => undefined,
        ...config,
    });
}
