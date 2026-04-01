import { apiClient } from '@http/client/apiClient';
import type { IApiClient } from '@http/interfaces/IApiClient';
import type { AuthResponse, LoginRequest, RegisterRequest } from '@features/auth/services/types/auth';


const API_BASE_URL = '/auth';

export class AuthService {

  private apiClient: IApiClient;

  constructor(apiClient: IApiClient) {
    this.apiClient = apiClient
  }

  async login(credentials: LoginRequest) {
    return this.apiClient.post<AuthResponse>(`${API_BASE_URL}/login`, credentials);
  }

  async register(credentials: RegisterRequest) {
    return this.apiClient.post<AuthResponse>(`${API_BASE_URL}/register`, credentials);
  }

  logout() {
    localStorage.removeItem("token");
  }

}

export const authService = new AuthService(apiClient);