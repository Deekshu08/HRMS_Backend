import { Request, Response, NextFunction } from "express";
import admin from "../../firebase";
import logger from "../../utils/logger";

const db = admin.firestore();

export const checkDuplicate =
  (collectionName: string, fields: string | string[], idParam?: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const fieldsArray = Array.isArray(fields) ? fields : [fields];
      const collectionRef = db.collection(collectionName);

      const snapshot = await collectionRef.get();

      for (const fieldName of fieldsArray) {
        const value: string = req.body[fieldName];
        if (!value) {
          logger.warn(
            `Duplicate check skipped: ${fieldName} missing in request body`
          );
          continue;
        }

        const normalizedValue = value.trim().toLowerCase();

        // const snapshot = await db
        //   .collection(collectionName)
        //   .where(fieldName, "==", value)
        //   .get();
        const duplicates = snapshot.docs.filter((doc) => {
          const docValue = (doc.data()[fieldName] || "")
            .toString()
            .trim()
            .toLowerCase();

          if (
            idParam &&
            req.params[idParam] &&
            doc.id === req.params[idParam]
          ) {
            return false;
          }

          return docValue === normalizedValue;
        });

        if (duplicates.length > 0) {
          logger.warn(
            `Duplicate found: ${fieldName} '${value}' already exists in ${collectionName}`
          );
          return res.status(400).json({ message: `Already exists.` });
        }
      }
      next();
    } catch (error: any) {
      logger.error(`Duplicate check error: ${error.message}`);
      return res.status(500).json({ message: "Duplicate check failed" });
    }
  };
