export interface User {
  name: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember: boolean;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const MOCK_USER: User = {
  name: "Адміністратор",
  email: "admin@gmail.com",
};

export const MOCK_PASSWORD = "admin123!";

export const AUTH_STORAGE_KEY = "meeple-market-user";
