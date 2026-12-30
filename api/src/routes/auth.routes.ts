import { Application, Router } from "express";
import authController from "../controllers/auth.controllers";

export default (app: Application): void => {
  const router = Router();

  // Publics : appelés sans access token valide
  router.post("/login", authController.login);
  router.post("/refresh", authController.refresh);
  router.post("/logout", authController.logout);

  app.use("/api/auth", router);
};
