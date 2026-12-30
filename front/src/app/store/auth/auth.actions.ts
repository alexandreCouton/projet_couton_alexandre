import { LoginResponse } from '../../models/user.model';

/** Connexion réussie : enregistre l'utilisateur et ses tokens. */
export class Login {
  static readonly type = '[Auth] Login';
  constructor(public readonly payload: LoginResponse) {}
}

export class UpdateAccessToken {
  static readonly type = '[Auth] Update Access Token';
  constructor(public readonly accessToken: string) {}
}

export class Logout {
  static readonly type = '[Auth] Logout';
}
