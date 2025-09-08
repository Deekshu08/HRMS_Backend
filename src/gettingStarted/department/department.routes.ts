import { Router } from "express";
import {
  addDepartment,
  fetchDepartments,
  updateDepartment,
  deleteDepartment,
} from "./department.controller";

import { authorizeRole } from "../../auth/middlewares/authorizeRole";
import { validateBody } from "../../auth/middlewares/validateBody";
import { UserRole } from "../../auth/constants/roles";
import { authenticateFirebaseUser } from "../../auth/middlewares/authenticateFirebaseUser";
import { checkDuplicate } from "../../auth/middlewares/checkDuplicate";

const router = Router();

router.post(
  "/",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  validateBody(["name", "code", "status"]),
  checkDuplicate("departments", ["code", "name"]),
  addDepartment
);

router.get("/", authenticateFirebaseUser, fetchDepartments);

router.put(
  "/:id",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  // validateBody(["name", "code", "status"]),
  checkDuplicate("departments", ["code", "name"], "id"),
  updateDepartment
);

router.delete(
  "/:id",
  authenticateFirebaseUser,
  authorizeRole(UserRole.SUPER_ADMIN),
  deleteDepartment
);

export default router;
