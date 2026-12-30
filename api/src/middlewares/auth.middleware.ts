import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";
import { parseId } from "../controllers/helpers";

const ALGORITHM = "HS256";
const ACCESS_TOKEN_TTL = "15m";

/** Génère l'access token : l'identifiant de l'utilisateur est porté par le claim `sub`. */
export const signAccessToken = (user: { id: number; email: string }): string =>
  jwt.sign({ email: user.email }, JWT_SECRET, {
    algorithm: ALGORITHM,
    subject: String(user.id),
    expiresIn: ACCESS_TOKEN_TTL
  });

/**
 * Exige un header `Authorization: Bearer <token>` valide (signature et expiration).
 * L'id de l'utilisateur connecté est ensuite disponible dans `res.locals.userId`.
 */
export const authenticateJWT = (req: Request, res: Response, next: NextFunction): void => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ message: "Authentification requise." });
    return;
  }
  try {
    const { sub } = jwt.verify(token, JWT_SECRET, { algorithms: [ALGORITHM] });
    res.locals.userId = Number(sub);
  } catch {
    res.status(401).json({ message: "Token invalide ou expiré." });
    return;
  }
  next();
};

/** À placer après `authenticateJWT` : un utilisateur n'agit que sur son propre compte (`:id`). */
export const requireSelf = (req: Request, res: Response, next: NextFunction): void => {
  if (parseId(req) !== res.locals.userId) {
    res.status(403).json({ message: "Vous ne pouvez agir que sur votre propre compte." });
    return;
  }
  next();
};
