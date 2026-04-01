import axios from 'axios';
import type { IApiClient } from '@http/interfaces/IApiClient';

const DEFAULT_LLM_TIMEOUT_MS = 250_000;

export class LlmApiClientImpl implements IApiClient {

  private client = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: Number(import.meta.env.VITE_LLM_TIMEOUT_MS) || DEFAULT_LLM_TIMEOUT_MS,
    headers: {
      'Content-Type': 'application/json',
    }
  });

  constructor() {
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem("token");
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const isUnauthorized = error.response?.status === 401;
        const isAuthEndpoint = error.config?.url?.includes("/auth/");

        if (isUnauthorized && !isAuthEndpoint) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string): Promise<T> {
    const response = await this.client.get(url);
    return response.data;
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.post(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.put(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete(url);
    return response.data;
  }

}

export const llmApiClient = new LlmApiClientImpl();
