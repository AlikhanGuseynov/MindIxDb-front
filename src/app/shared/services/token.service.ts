import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

@Injectable({
    providedIn: 'root'
})
export class TokenService {
    constructor(private storageService: StorageService) { }

    /**
     * Get access token
     */
    getToken(): string | null {
        return this.storageService.getItem(TOKEN_KEY);
    }

    /**
     * Set access token
     */
    setToken(token: string): void {
        this.storageService.setItem(TOKEN_KEY, token);
    }

    /**
     * Get refresh token
     */
    getRefreshToken(): string | null {
        return this.storageService.getItem(REFRESH_TOKEN_KEY);
    }

    /**
     * Set refresh token
     */
    setRefreshToken(token: string): void {
        this.storageService.setItem(REFRESH_TOKEN_KEY, token);
    }

    /**
     * Remove all tokens
     */
    clearTokens(): void {
        this.storageService.removeItem(TOKEN_KEY);
        this.storageService.removeItem(REFRESH_TOKEN_KEY);
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        return this.storageService.hasItem(TOKEN_KEY);
    }
}
