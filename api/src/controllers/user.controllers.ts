import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { Request, Response } from "express";
import { UniqueConstraintError, ValidationError } from "sequelize";
import { promisify } from "util";
import db from "../models";
import { UserInstance } from "../models/users.model";
import { errorMessage, isNonEmptyString, parseId } from "./helpers";

const Users = db.users;

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number
) => Promise<Buffer>;

const KEY_LENGTH = 64;

const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt}:${hash.toString("hex")}`;
};

export const verifyPassword = async (password: string, stored: string): Promise<boolean> => {
  const [salt, hash] = stored.split(":");
  const actual = await scryptAsync(password, salt, KEY_LENGTH);
  return timingSafeEqual(actual, Buffer.from(hash, "hex"));
};

export const toPublic = ({ id, login, lastName, firstName, email }: UserInstance) => ({
  id,
  login,
  lastName,
  firstName,
  email
});

const sendWriteError = (res: Response, err: unknown, action: string): void => {
  if (err instanceof UniqueConstraintError) {
    res.status(409).json({ message: "Ce login ou cet email est déjà utilisé." });
  } else if (err instanceof ValidationError) {
    res.status(400).json({ message: errorMessage(err) });
  } else {
    res.status(500).json({
      message: `Erreur lors de ${action} de l'utilisateur: ` + errorMessage(err)
    });
  }
};

export const getAll = async (_req: Request, res: Response): Promise<void> => {
  try {
    const data = await Users.findAll({
      attributes: { exclude: ["password"] },
      order: [["id", "ASC"]]
    });
    res.status(200).json(data);
  } catch (err: unknown) {
    res.status(500).json({
      message: "Erreur lors de la récupération des utilisateurs: " + errorMessage(err)
    });
  }
};


export const create = async (req: Request, res: Response): Promise<void> => {
  const { login, password, lastName, firstName, email } = req.body;
  if (!isNonEmptyString(password)) {
    res.status(400).json({ message: "Le mot de passe est requis." });
    return;
  }
  try {
    const user = await Users.create({
      login,
      password: await hashPassword(password),
      lastName,
      firstName,
      email
    });
    res.status(201).json(toPublic(user));
  } catch (err: unknown) {
    sendWriteError(res, err, "la création");
  }
};

/** Met à jour le profil (hors mot de passe). */
export const update = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req);
  const { login, lastName, firstName, email } = req.body;
  try {
    const user = await Users.findByPk(id);
    if (!user) {
      res.status(404).json({ message: `Aucun utilisateur trouvé avec l'id=${id}.` });
      return;
    }
    await user.update({ login, lastName, firstName, email });
    res.status(200).json(toPublic(user));
  } catch (err: unknown) {
    sendWriteError(res, err, "la modification");
  }
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req);
  try {
    const deleted = await Users.destroy({ where: { id } });
    if (deleted) {
      await db.refreshTokens.destroy({ where: { userId: id } });
      res.status(204).send();
    } else {
      res.status(404).json({ message: `Aucun utilisateur trouvé avec l'id=${id}.` });
    }
  } catch (err: unknown) {
    res.status(500).json({
      message: `Erreur lors de la suppression de l'utilisateur id=${id}: ` + errorMessage(err)
    });
  }
};

export default { getAll, create, update, remove };
