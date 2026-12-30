import { Request } from "express";

export const parseId = (req: Request): number => {
  const paramId = req.params.id;
  return Array.isArray(paramId) ? Number(paramId[0]) : Number(paramId);
};

export const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

export const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);
