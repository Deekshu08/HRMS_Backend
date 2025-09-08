import { Router } from "express";
import {
  addDesignation,
  fetchDesignations,
  updateDesignation,
  deleteDesignation,
} from "./designation.controller";

import { authorizeRole } from "../../auth/middlewares/authorizeRole";
import { validateBody } from "../../auth/middlewares/validateBody";
import { UserRole } from "../../auth/constants/roles";
import { authenticateFirebaseUser } from "../../auth/middlewares/authenticateFirebaseUser";
import { checkDuplicate } from "../../auth/middlewares/checkDuplicate";

const router = Router();

router.post(
  "/create/",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  validateBody(["designationName", "code", "department", "status"]),
  checkDuplicate("designations", ["code", "designationName"]),
  addDesignation
);

router.get("/get/", authenticateFirebaseUser, fetchDesignations);

router.put(
  "/update/:id",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  // validateBody(["designationName", "code", "department"]),
  checkDuplicate("designations", ["code", "designationName"], "id"),
  updateDesignation
);

router.delete(
  "/delete/:id",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  deleteDesignation
);

export default router;
