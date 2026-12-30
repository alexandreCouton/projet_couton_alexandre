import { Application, Router } from "express";
import pollutionController from "../controllers/pollution.controllers";
import { authenticateJWT } from "../middlewares/auth.middleware";

export default (app: Application): void => {
  const router = Router();

  router.get("/", pollutionController.getAll);

  // Route GET /api/pollutions/:id
  router.get("/:id", pollutionController.getById);

  // Privés : réservés aux utilisateurs connectés
  router.post("/", authenticateJWT, pollutionController.create);
  router.put("/:id", authenticateJWT, pollutionController.update);
  router.delete("/:id", authenticateJWT, pollutionController.remove);

  // Exposition sous /api/pollutions et /api/pollution (singulier et pluriel)
  app.use("/api/pollutions", router);
  app.use("/api/pollution", router);
};
