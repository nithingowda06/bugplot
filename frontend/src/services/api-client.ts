'use client';

import { createClient } from '@/lib/supabase/client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private baseUrl: string;
  private abortControllers: Map<string, AbortController> = new Map();

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = await this.getAuthHeaders();

    const controller = new AbortController();
    const requestId = Math.random().toString(36).substring(7);
    this.abortControllers.set(requestId, controller);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      this.abortControllers.delete(requestId);

      if (!response.ok) {
        let errorData: { error?: { code: string; message: string } } = {};
        try {
          errorData = await response.json();
        } catch {
          // Ignore JSON parse errors
        }

        const error = new Error(
          errorData.error?.message || `API error: ${response.status}`
        ) as Error & { code?: string; status?: number };
        error.code = errorData.error?.code || 'API_ERROR';
        error.status = response.status;
        throw error;
      }

      if (response.status === 204) {
        return {} as T;
      }

      return response.json();
    } catch (error) {
      this.abortControllers.delete(requestId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw error;
      }

      if (error instanceof Error && 'status' in error) {
        throw error;
      }

      throw new Error('Network error. Please check your connection.') as Error & { code: 'NETWORK_ERROR' };
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  abortAll() {
    this.abortControllers.forEach((controller) => controller.abort());
    this.abortControllers.clear();
  }
}

export const apiClient = new ApiClient();