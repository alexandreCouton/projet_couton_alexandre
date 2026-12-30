import { createHash, randomBytes } from "crypto";
import { Request, Response } from "express";
import { Op } from "sequelize";
import { signAccessToken } from "../middlewares/auth.middleware";
import db from "../models";
import { errorMessage, isNonEmptyString } from "./helpers";
import { toPublic, verifyPassword } from "./user.controllers";

const Users = db.users;
const RefreshTokens = db.refreshTokens;

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours

const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");

const createRefreshToken = async (userId: number): Promise<string> => {
  const token = randomBytes(32).toString("hex");
  await RefreshTokens.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
  });
  return token;
};

/** POST /api/auth/login : { email, password } → { accessToken, refreshToken, user } */
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    res.status(400).json({ message: "L'email et le mot de passe sont requis." });
    return;
  }
  try {
    const user = await Users.findOne({ where: { email } });
    if (!user || !(await verifyPassword(password, user.password))) {
      res.status(401).json({ message: "Email ou mot de passe incorrect." });
      return;
    }
    // Ménage : les refresh tokens expirés ne servent plus à rien.
    await RefreshTokens.destroy({ where: { expiresAt: { [Op.lt]: new Date() } } });
    res.status(200).json({
      accessToken: signAccessToken(user),
      refreshToken: await createRefreshToken(user.id),
      user: toPublic(user)
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Erreur lors de la connexion: " + errorMessage(err) });
  }
};

/** POST /api/auth/refresh : { refreshToken } → { accessToken } */
export const refresh = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!isNonEmptyString(refreshToken)) {
    res.status(400).json({ message: "Le refresh token est requis." });
    return;
  }
  try {
    const stored = await RefreshTokens.findOne({
      where: { tokenHash: hashToken(refreshToken), expiresAt: { [Op.gt]: new Date() } }
    });
    const user = stored && (await Users.findByPk(stored.userId));
    if (!user) {
      res.status(401).json({ message: "Session expirée, reconnectez-vous." });
      return;
    }
    res.status(200).json({ accessToken: signAccessToken(user) });
  } catch (err: unknown) {
    res.status(500).json({
      message: "Erreur lors du renouvellement de la session: " + errorMessage(err)
    });
  }
};

/** POST /api/auth/logout : { refreshToken } → 204. Révoque le refresh token. */
export const logout = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!isNonEmptyString(refreshToken)) {
    res.status(400).json({ message: "Le refresh token est requis." });
    return;
  }
  try {
    await RefreshTokens.destroy({ where: { tokenHash: hashToken(refreshToken) } });
    res.status(204).send();
  } catch (err: unknown) {
    res.status(500).json({ message: "Erreur lors de la déconnexion: " + errorMessage(err) });
  }
};

export default { login, refresh, logout };
