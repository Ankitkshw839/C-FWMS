/**
 * Authentication Service
 * Handles user authentication operations
 */

import api from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'STAFF';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post('/auth/login', credentials);
    
    // Store token and user in localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  },

  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('securityVerified');
  },

  /**
   * Get current user from localStorage
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  /**
   * Check if current user is admin
   */
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'ADMIN';
  },

  /**
   * Check if current user is staff
   */
  isStaff(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'STAFF';
  },

  /**
   * Get user role
   */
  getUserRole(): 'ADMIN' | 'STAFF' | null {
    const user = this.getCurrentUser();
    return user?.role || null;
  },

  /**
   * Register new user (Admin only)
   */
  async register(data: {
    name: string;
    email: string;
    password: string;
    role?: 'ADMIN' | 'STAFF';
  }): Promise<any> {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
};
