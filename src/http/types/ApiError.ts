export interface ApiSubError {
    field?: string;
    message: string;
}

export interface ApiError {
    error: string;
    message: string;
    path: string;
    status: number;
    timestamp: string;
    subErrors?: ApiSubError[];
}