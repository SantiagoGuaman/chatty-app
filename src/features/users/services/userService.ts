import { apiClient } from "@http/client/apiClient";
import type { IApiClient } from "@http/interfaces/IApiClient";
import type { UserResponse } from "./types/user";

const API_BASE_URL = '/usuario';

export class UserService {
    private apiClient: IApiClient;

    constructor(apiClient: IApiClient) {
        this.apiClient = apiClient
    }

    async getAllUsers() {
        return this.apiClient.get<UserResponse[]>(`${API_BASE_URL}/all`);
    }

}

export const userService = new UserService(apiClient);