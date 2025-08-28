import { Request, Response } from "express";
import logger from "../../utils/logger";
import { getTotalEmployees } from "./totalCount.service";

export const activeEmployees = async (_req: Request, res: Response) => {
  try {
    const total = await getTotalEmployees();
    logger.info(`Fetch total activeEmployees:, ${total}`);
    res.status(200).json({ total });
  } catch (error: any) {
    logger.error("Error fetching total employees count", {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Internal server error" });
  }
};

// export const totalPayslipCount = async (req: Request, res: Response) => {
//   try {
//     const count = await getTotalPayslipCount();
//     logger.info(`Fetch total payslipCount:, ${count}`);
//     res.status(200).json({ totalPayslipCount: count });
//   } catch (error: any) {
//     logger.error("Error in controller fetching payslip count:", error.message);
//     res.status(500).json({ message: "Failed to fetch total payslip count" });
//   }
// };
