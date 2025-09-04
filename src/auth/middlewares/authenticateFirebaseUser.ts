import { Request, Response, NextFunction } from "express";
import admin from "../../firebase";
import { getUserDataByUid } from "../services/auth.service";
import logger from "../../utils/logger";
import crypto from "crypto";
import { getFirestore } from "firebase-admin/firestore";

const db = getFirestore();

export const authenticateFirebaseUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    logger.warn("Authentication failed: No token provided");
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  try {
    // First, check if this exact token was revoked for device-specific logout
    const revokedDoc = await db
      .collection("revokedAccessTokens")
      .doc(tokenHash)
      .get();

    if (revokedDoc.exists) {
      const data = revokedDoc.data() as { exp?: number } | undefined;
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (!data?.exp || data.exp > nowSeconds) {
        logger.warn("Authentication failed: Token has been revoked for this device");
        return res
          .status(401)
          .json({ message: "Unauthorized: Token revoked for this device" });
      }
    }

    const decodedToken = await admin.auth().verifyIdToken(token, true);

    if (!decodedToken.email) {
      return res.status(400).json({ message: "Email is missing in token" });
    }

    const userData = await getUserDataByUid(decodedToken.uid);
    if (!userData) {
      logger.warn(`User UID ${decodedToken.uid} not found in DB`);
      return res.status(404).json({ message: "User not found in database" });
    }

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      role: userData.role || null,
    };
    logger.info(
      `User authenticated: ${decodedToken.email} (${decodedToken.uid})`
    );
    next();
  } catch (error) {
    if (error instanceof Error) {
      logger.error(`Authentication error: ${error.message}`);
    } else {
      logger.error(`Authentication error: ${JSON.stringify(error)}`);
    }

    return res
      .status(401)
      .json({ message: "Unauthorized: Invalid or expired token" });
  }
};
