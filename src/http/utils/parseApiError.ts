import type { ApiError } from "@http/types/ApiError";

type FieldErrors = Record<string, string>;

function getApiErrorData(error: unknown): ApiError | null {
    if (
        error &&
        typeof error === "object" &&
        "response" in error &&
        (error as any).response?.data
    ) {
        return (error as any).response.data as ApiError;
    }

    return null;
}

export function parseApiError(error: unknown, fallback = "Ocurrió un error inesperado"): string {
    const data = getApiErrorData(error);
    if (data) {
        return data.message ?? fallback;
    }
    return fallback;
}

export function parseApiFieldErrors(error: unknown): FieldErrors {
    const data = getApiErrorData(error);
    if (!data?.subErrors?.length) {
        return {};
    }

    return data.subErrors.reduce<FieldErrors>((acc, subError) => {
        if (subError.field && !acc[subError.field]) {
            acc[subError.field] = subError.message;
        }
        return acc;
    }, {});
}