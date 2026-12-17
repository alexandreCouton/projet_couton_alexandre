import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { User } from '../../models/user.model';
import { Login, Logout, UpdateAccessToken } from './auth.actions';
import { AuthStateModel } from './auth.model';

const INITIAL_STATE: AuthStateModel = {
  user: null,
  accessToken: null,
  refreshToken: null,
};

/** État d'authentification, persisté dans le localStorage sous la clé `auth`. */
@State<AuthStateModel>({
  name: 'auth',
  defaults: INITIAL_STATE,
})
@Injectable()
export class AuthState {
  @Selector()
  static user(state: AuthStateModel): User | null {
    return state.user;
  }

  @Selector()
  static accessToken(state: AuthStateModel): string | null {
    return state.accessToken;
  }

  @Selector()
  static refreshToken(state: AuthStateModel): string | null {
    return state.refreshToken;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return !!state.accessToken;
  }

  @Selector()
  static username(state: AuthStateModel): string | null {
    return state.user && `${state.user.firstName} ${state.user.lastName}`;
  }

  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, { payload }: Login): void {
    const { user, accessToken, refreshToken } = payload;
    ctx.setState({ user, accessToken, refreshToken });
  }

  @Action(UpdateAccessToken)
  updateAccessToken(ctx: StateContext<AuthStateModel>, { accessToken }: UpdateAccessToken): void {
    if (ctx.getState().refreshToken) {
      ctx.patchState({ accessToken });
    }
  }

  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>): void {
    ctx.setState(INITIAL_STATE);
  }
}
