import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';
import { User, LoginCredentials, AuthResponse, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'erp_token';
  private readonly REFRESH_TOKEN_KEY = 'erp_refresh_token';
  private readonly USER_KEY = 'erp_user';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private mockUsers: User[] = [
    {
      id: '1',
      email: 'admin@erp.com',
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
      createdAt: new Date(),
      lastLogin: new Date()
    },
    {
      id: '2',
      email: 'manager@erp.com',
      firstName: 'Store',
      lastName: 'Manager',
      role: UserRole.STORE_MANAGER,
      storeId: 'store1',
      isActive: true,
      createdAt: new Date(),
      lastLogin: new Date()
    }
  ];

  constructor() {
    this.loadUserFromStorage();
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return of(null).pipe(
      delay(1000), // Simulate network delay
      map(() => {
        const user = this.mockUsers.find(u => u.email === credentials.email);
        
        if (!user || !this.validatePassword(credentials.password as any)) {
          throw new Error('Invalid credentials');
        }

        if (!user.isActive) {
          throw new Error('Account is deactivated');
        }

        const token = this.generateMockJWT(user);
        const refreshToken = this.generateMockRefreshToken(user);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        const authResponse: AuthResponse = {
          user: { ...user, lastLogin: new Date() },
          token,
          refreshToken,
          expiresAt
        };

        this.storeAuthData(authResponse);
        this.currentUserSubject.next(authResponse.user);

        return authResponse;
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem(this.REFRESH_TOKEN_KEY);
    
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    return of(null).pipe(
      delay(500),
      map(() => {
        const user = this.currentUserSubject.value;
        if (!user) {
          throw new Error('No user found');
        }

        const token = this.generateMockJWT(user);
        const newRefreshToken = this.generateMockRefreshToken(user);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        const authResponse: AuthResponse = {
          user,
          token,
          refreshToken: newRefreshToken,
          expiresAt
        };

        this.storeAuthData(authResponse);
        return authResponse;
      })
    );
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem(this.TOKEN_KEY);
    return !!token && !this.isTokenExpired(token);
  }

  hasRole(role: UserRole): boolean {
    const user = this.currentUserSubject.value;
    return user?.role === role || false;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.currentUserSubject.value;
    return user ? roles.includes(user.role) : false;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem(this.USER_KEY);
    const token = localStorage.getItem(this.TOKEN_KEY);
    
    if (userStr && token && !this.isTokenExpired(token)) {
      const user = JSON.parse(userStr);
      this.currentUserSubject.next(user);
    } else {
      this.logout();
    }
  }

  private storeAuthData(authResponse: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, authResponse.token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, authResponse.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(authResponse.user));
  }

  private validatePassword(password: string): boolean {
    // Mock password validation - in real app, this would be handled by backend
    return password === 'password123';
  }

  private generateMockJWT(user: User): string {
    const header = {
      alg: 'HS256',
      typ: 'JWT'
    };

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      storeId: user.storeId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    };

    return `${btoa(JSON.stringify(header))}.${btoa(JSON.stringify(payload))}.mock_signature`;
  }

  private generateMockRefreshToken(user: User): string {
    return `refresh_${user.id}_${Date.now()}`;
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}
