import { getFirestore } from "firebase-admin/firestore";
import { UserRole } from "../constants/roles";
import admin from "../../firebase";
import logger from "../../utils/logger";
import axios from "axios";
import crypto from "crypto";

const db = getFirestore();

export const createUserWithRole = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole,
  isLoginEnabled: boolean,
  isAccountLocked: boolean
) => {
  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName,
    });

    await db.collection("users").doc(userRecord.uid).set({
      uid: userRecord.uid,
      email,
      displayName,
      role,
      isLoginEnabled,
      isAccountLocked,
      createdAt: new Date().toISOString(),
    });
    logger.info(`User created with role: ${role} | UID: ${userRecord.uid}`);
    return userRecord;
  } catch (error: any) {
    logger.error(`Failed to create user with role ${role}: ${error.message}`);
    throw error;
  }
};

export const checkSuperAdminExists = async (): Promise<boolean> => {
  try {
    const snapshot = await db
      .collection("users")
      .where("role", "==", UserRole.SUPER_ADMIN)
      .limit(1)
      .get();

    const exists = !snapshot.empty;
    logger.info(`Super Admin exists: ${exists}`);
    return exists;
  } catch (error: any) {
    logger.error(`Error checking Super Admin existence: ${error.message}`);
    throw error;
  }
};

export const getUserDataByUid = async (
  uid: string
): Promise<{
  role: UserRole;
  isLoginEnabled: boolean;
  isAccountLocked: boolean;
} | null> => {
  try {
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      logger.warn(`User with UID ${uid} not found`);
      return null;
    }

    const data = userDoc.data();
    logger.info(`User fetched for UID ${uid} | Role: ${data?.role}`);
    return {
      role: data?.role,
      isLoginEnabled: data?.isLoginEnabled,
      isAccountLocked: data?.isLoginEnabled,
    };
  } catch (error: any) {
    logger.error(`Error fetching user ${uid}: ${error.message}`);
    throw error;
  }
};

export const refreshAccessToken = async (refreshToken: string) => {
  try {
    // Reject if this refresh token was revoked for device-specific logout
    const refreshHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
    const revoked = await db.collection("revokedRefreshTokens").doc(refreshHash).get();
    if (revoked.exists) {
      logger.warn("Attempt to use revoked refresh token");
      throw new Error("Revoked refresh token");
    }

    const apiKey = process.env.FIREBASE_API_KEY;
    const response = await axios.post(
      `https://securetoken.googleapis.com/v1/token?key=${apiKey}`,
      {
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }
    );

    logger.info(`Access token refreshed for refreshToken`);
    return {
      accessToken: response.data.id_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
    };
  } catch (error: any) {
    logger.error(`Failed to refresh token: ${error.message}`);
    throw error;
  }
};

export const logoutUser = async (token: string, refreshToken?: string) => {
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAtSeconds = decodedToken.exp; // seconds since epoch

    await db
      .collection("revokedAccessTokens")
      .doc(tokenHash)
      .set({
        uid: decodedToken.uid,
        exp: expiresAtSeconds,
        createdAt: new Date().toISOString(),
      });

    if (refreshToken) {
      const refreshHash = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");
      await db
        .collection("revokedRefreshTokens")
        .doc(refreshHash)
        .set({
          uid: decodedToken.uid,
          createdAt: new Date().toISOString(),
        });
    }

    logger.info(`Logout successful for device | UID: ${decodedToken.uid}`);
    return "Logout successful. This device's tokens have been revoked.";
  } catch (error: any) {
    logger.error(`Logout failed: ${error.message}`);
    throw error;
  }
};
