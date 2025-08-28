import { Router } from "express";
import { authenticateFirebaseUser } from "../../auth/middlewares/authenticateFirebaseUser";
import { activeEmployees } from "./totalCount.controller";

const router = Router();

router.get("/activeEmployees/get", authenticateFirebaseUser, activeEmployees);

// router.get("/payslipCount/get", authenticateFirebaseUser, totalPayslipCount);

export default router;
