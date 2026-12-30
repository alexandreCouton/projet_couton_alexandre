export interface SignupRequest {
  login: string;
  password: string;
  lastName: string;
  firstName: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: number;
  login: string;
  lastName: string;
  firstName: string;
  email: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
