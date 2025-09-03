export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  storeId?: string;
  isActive: boolean;
  createdAt: Date;
  lastLogin?: Date;
}

export interface LoginCredentials {
  email?: string;
  password?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresAt: Date;
}

export enum UserRole {
  ADMIN = 'admin',
  STORE_MANAGER = 'store_manager',
  EMPLOYEE = 'employee',
  REGIONAL_MANAGER = 'regional_manager'
}
