import { getAllEmployees } from "../../employee/controller/employee";
import logger from "../../utils/logger";

export const getTotalEmployees = async (): Promise<number> => {
  try {
    const result = await getAllEmployees(1, 1);
    return result.total;
  } catch (error: any) {
    logger.error("Error fetching total employees:", error.message);
    throw new Error("Failed to fetch total employees");
  }
};

// export const getTotalPayslipCount = async (): Promise<number> => {
//   try {
//     const snapshot = await salaryCollection
//       .where("isDeleted", "==", false)
//       .get();

//     return snapshot.size; // total active payslips
//   } catch (error: any) {
//     logger.error("Error fetching payslip count:", error.message);
//     throw new Error("Failed to fetch payslip count");
//   }
// };
