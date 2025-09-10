import { Router } from "express";
import {
  addLocation,
  deleteLocationHandler,
  fetchLocations,
  updateLocationHandler,
} from "./location.controller";
import { authenticateFirebaseUser } from "../../auth/middlewares/authenticateFirebaseUser";
import { validateBody } from "../../auth/middlewares/validateBody";
import { checkDuplicate } from "../../auth/middlewares/checkDuplicate";

const router = Router();

router.post(
  "/create/",
  authenticateFirebaseUser,
  validateBody(["cityName", "code", "state", "status"]),
  checkDuplicate("locations", ["code", "cityName"]),
  addLocation
);

router.get("/get/", authenticateFirebaseUser, fetchLocations);

router.put(
  "/update/:id",
  authenticateFirebaseUser,
  // validateBody(["cityName", "code", "state"]),
  checkDuplicate("locations", ["code", "cityName"]),
  updateLocationHandler
);

router.delete("/delete/:id", authenticateFirebaseUser, deleteLocationHandler);

export default router;
