import { Router } from "express";
import { authenticateFirebaseUser } from "../../auth/middlewares/authenticateFirebaseUser";
import {
  addHolidayGroup,
  deleteHolidayGroupHandler,
  fetchHolidayGroups,
  updateHolidayGroupHandler,
} from "./holidayConfig.controller";
import { validateBody } from "../../auth/middlewares/validateBody";
import { checkDuplicate } from "../../auth/middlewares/checkDuplicate";

const router = Router();

router.post(
  "/create/",
  authenticateFirebaseUser,
  validateBody(["name", "code", "description"]),
  checkDuplicate("holidayConfiguration", ["code", "name"]),
  addHolidayGroup
);

router.get("/get/", authenticateFirebaseUser, fetchHolidayGroups);

router.put(
  "/update/:id",
  authenticateFirebaseUser,
  // validateBody(["name", "code", "description"]),
  checkDuplicate("holidayConfiguration", ["code", "name"]),
  updateHolidayGroupHandler
);

router.delete(
  "/delete/:id",
  authenticateFirebaseUser,
  deleteHolidayGroupHandler
);

export default router;
