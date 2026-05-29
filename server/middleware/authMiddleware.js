// server/middleware/authMiddleware.js
import admin from "firebase-admin";
// Removed: import { db } from "../server.js"; // We will get db directly from admin.firestore()

const authMiddleware = async (req, res, next) => {
  const idToken = req.headers.authorization?.split("Bearer ")[1];

  if (!idToken) {
    console.warn("AuthMiddleware: No token provided in Authorization header.");
    return res
      .status(401)
      .json({ success: false, error: "No token provided. Unauthorized." });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken; // Store decoded token (includes uid, email, etc.)

    // Get Firestore instance directly from admin (safer in middleware context)
    const firestoreDb = admin.firestore();

    // Attempt to fetch user profile from Firestore
    const userDoc = await firestoreDb
      .collection("users")
      .doc(decodedToken.uid)
      .get();

    // --- THE CRITICAL CHANGE: userDoc.exists (boolean) instead of userDoc.exists() (method) ---
    if (userDoc.exists) {
      // This is now correct for firebase-admin DocumentSnapshot
      req.user.role = userDoc.data().role;
      req.user.name = userDoc.data().name; // Add name if available
      req.user.address = userDoc.data().address; // Add address if available
    } else {
      req.user.role = "customer"; // Default role if not found in 'users' collection
      console.warn(
        `AuthMiddleware: User profile for UID ${decodedToken.uid} not found in 'users' collection. Defaulting role to 'customer'.`
      );
    }
    next();
  } catch (error) {
    console.error(
      "AuthMiddleware Error: Error verifying Firebase ID token or fetching user profile:",
      error
    );
    if (error.code === "auth/id-token-expired") {
      return res.status(401).json({
        success: false,
        error: "Authentication token expired. Please log in again.",
      });
    } else if (
      error.code === "auth/argument-error" ||
      error.code === "auth/invalid-id-token"
    ) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid authentication token." });
    }
    // General fallback for other errors, including the previous TypeError
    return res.status(500).json({
      success: false,
      error:
        "Authentication failed due to server configuration. Please contact support.",
    });
  }
};

export default authMiddleware;

// // server/middleware/authMiddleware.js
// import admin from "firebase-admin";
// import { db } from "../server.js"; // Assuming db is exported from server.js if not globally available

// const authMiddleware = async (req, res, next) => {
//   const idToken = req.headers.authorization?.split("Bearer ")[1];

//   if (!idToken) {
//     return res
//       .status(401)
//       .json({ success: false, error: "No token provided. Unauthorized." });
//   }

//   try {
//     const decodedToken = await admin.auth().verifyIdToken(idToken);
//     req.user = decodedToken; // Store decoded token (includes uid, email, etc.)

//     // Fetch custom role from Firestore for more reliable role checking and full profile
//     const userDoc = await db.collection("users").doc(decodedToken.uid).get();
//     if (userDoc.exists()) {
//       req.user.role = userDoc.data().role;
//       req.user.name = userDoc.data().name; // Add name if available
//       req.user.address = userDoc.data().address; // Add address if available
//     } else {
//       req.user.role = "customer"; // Default role if not found in 'users' collection (e.g., brand new sign-up before profile completion)
//     }
//     next();
//   } catch (error) {
//     console.error("Error verifying Firebase ID token:", error);
//     // Specifically catch Firebase token errors for more descriptive messages
//     if (error.code === "auth/id-token-expired") {
//       return res.status(401).json({
//         success: false,
//         error: "Authentication token expired. Please log in again.",
//       });
//     } else if (
//       error.code === "auth/argument-error" ||
//       error.code === "auth/invalid-id-token"
//     ) {
//       return res
//         .status(401)
//         .json({ success: false, error: "Invalid authentication token." });
//     }
//     return res
//       .status(401)
//       .json({ success: false, error: "Authentication failed. Unauthorized." });
//   }
// };

// export default authMiddleware;
