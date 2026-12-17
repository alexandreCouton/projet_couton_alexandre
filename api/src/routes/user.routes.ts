import { Application, Router } from "express";
import userController from "../controllers/user.controllers";
import { authenticateJWT, requireSelf } from "../middlewares/auth.middleware";

export default (app: Application): void => {
  const router = Router();

  router.post("/", userController.create);

  router.get("/", authenticateJWT, userController.getAll);
  router.put("/:id(\\d+)", authenticateJWT, requireSelf, userController.update);
  router.delete("/:id(\\d+)", authenticateJWT, requireSelf, userController.remove);

  app.use("/api/users", router);
};
