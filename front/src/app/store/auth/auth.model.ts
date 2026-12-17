import { User } from '../../models/user.model';

export interface AuthStateModel {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}
