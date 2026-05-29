// server/server.js
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import admin from "firebase-admin"; // Firebase Admin SDK

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const serviceAccountPath = path.resolve(
  __dirname,
  "./config/serviceAccountKey.json"
);

let serviceAccount;
try {
  serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
  console.log("SERVER INIT: Service Account Key loaded successfully.");
} catch (error) {
  console.error(
    "SERVER INIT ERROR: Failed to load service account key:",
    error.message
  );
  console.error(
    "Please ensure 'serviceAccountKey.json' exists at the correct path: ",
    serviceAccountPath
  );
  console.error(
    "This is critical for Firebase Admin SDK initialization. Exiting process."
  );
  process.exit(1); // Exit if critical config is missing
}

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log("SERVER INIT: Firebase Admin SDK initialized successfully.");
} catch (error) {
  console.error(
    "SERVER INIT ERROR: Failed to initialize Firebase Admin SDK:",
    error.message
  );
  console.error(
    "This often indicates issues with the service account key's format or permissions."
  );
  process.exit(1);
}

export const db = admin.firestore();

import authMiddleware from "./middleware/authMiddleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// --- Product Routes (Assumed existing, add your actual product routes here if not already present) ---
app.get("/api/products", async (req, res) => {
  try {
    const productsSnapshot = await db.collection("products").get();
    const products = productsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.post("/api/admin/products", authMiddleware, async (req, res) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ success: false, error: "Forbidden: Admins only." });
  }
  try {
    const productRef = await db.collection("products").add(req.body);
    res.status(201).json({ success: true, id: productRef.id });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ success: false, error: "Failed to add product" });
  }
});

// --- Authentication & User Management Routes ---

// Endpoint for user registration (customer) - CRITICAL LOGGING HERE
app.post("/api/register", async (req, res) => {
  console.log("\n--- /api/register Request Start ---");
  console.log("Backend: Request Body received:", req.body);

  const { uid, email, name, address } = req.body;

  if (!uid || !email || !name || !address) {
    console.error(
      "Backend: Registration error: Missing required fields. Received:",
      req.body
    );
    return res
      .status(400)
      .json({ success: false, error: "Missing required registration data." });
  }

  try {
    console.log(
      `Backend: Checking if user profile for UID: ${uid} exists in Firestore.`
    );
    const userProfileDoc = await db.collection("users").doc(uid).get();

    if (userProfileDoc.exists) {
      console.warn(
        `Backend: User profile for UID ${uid} already exists. Returning 200 OK.`
      );
      return res.status(200).json({
        success: true,
        message: "User profile already exists.",
        uid: uid,
      });
    }

    const newProfileData = {
      uid: uid,
      email: email,
      name: name,
      address: address,
      role: "customer",
      totalOrders: 0,
      totalRevenue: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    console.log(
      "Backend: New user profile data to be written:",
      newProfileData
    );

    console.log(
      `Backend: Attempting to create user profile document for UID: ${uid}`
    );
    await db.collection("users").doc(uid).set(newProfileData);
    console.log(
      `Backend: SUCCESSFULLY created user profile document for UID: ${uid} in Firestore.`
    );

    res.status(201).json({
      success: true,
      message: "User profile created successfully!",
      uid: uid,
    });
  } catch (error) {
    console.error(
      `Backend: ERROR during /api/register Firestore write for UID ${uid}:`,
      error.code,
      error.message
    );
    if (error.code === "permission-denied") {
      res.status(403).json({
        success: false,
        error:
          "Permission denied to write user profile to Firestore. Check Firebase Security Rules for '/users/{userId}'.",
      });
    } else {
      res.status(500).json({
        success: false,
        error: `Failed to create user profile: ${error.message}. Please check backend logs.`,
      });
    }
  } finally {
    console.log("--- /api/register Request End ---");
  }
});

// Endpoint for fetching a logged-in user's profile
app.get("/api/profile", authMiddleware, async (req, res) => {
  console.log("\n--- /api/profile Request Start ---");
  const userId = req.user.uid;
  console.log(
    `Backend /api/profile: Attempting to fetch profile for UID: ${userId}`
  );
  try {
    const userDoc = await db.collection("users").doc(userId).get();
    if (!userDoc.exists) {
      console.log(
        `Backend /api/profile: User profile for UID ${userId} NOT FOUND in Firestore.`
      );
      return res
        .status(404)
        .json({ success: false, error: "User profile not found." });
    }
    console.log(
      `Backend /api/profile: User profile for UID ${userId} found. Role: ${
        userDoc.data().role
      }`
    );
    res.status(200).json({ success: true, data: userDoc.data() });
  } catch (error) {
    console.error("Backend /api/profile: Error fetching user profile:", error);
    res.status(500).json({ success: false, error: "Failed to fetch profile." });
  } finally {
    console.log("--- /api/profile Request End ---");
  }
});

// Endpoint for updating a logged-in user's profile
app.put("/api/profile/update", authMiddleware, async (req, res) => {
  console.log("\n--- /api/profile/update Request Start ---");
  const userId = req.user.uid;
  const { name, address } = req.body;
  console.log(
    `Backend /api/profile/update: Updating profile for UID: ${userId} with data:`,
    { name, address }
  );
  try {
    await db.collection("users").doc(userId).update({
      name: name,
      address: address,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log(
      `Backend /api/profile/update: Successfully updated profile for UID: ${userId}`
    );
    res
      .status(200)
      .json({ success: true, message: "Profile updated successfully." });
  } catch (error) {
    console.error(
      "Backend /api/profile/update: Error updating user profile:",
      error
    );
    res
      .status(500)
      .json({ success: false, error: "Failed to update profile." });
  } finally {
    console.log("--- /api/profile/update Request End ---");
  }
});

// Endpoint for Admin to get all Customers
app.get("/api/customers", authMiddleware, async (req, res) => {
  console.log("\n--- /api/customers Request Start ---");
  if (req.user.role !== "admin") {
    console.warn(
      `Backend /api/customers: Forbidden access attempt by non-admin UID: ${req.user.uid}, Role: ${req.user.role}`
    );
    return res
      .status(403)
      .json({ success: false, error: "Forbidden: Admins only." });
  }
  console.log(
    "Backend /api/customers: Fetching all customer profiles (Admin access)."
  );
  try {
    const querySnapshot = await db
      .collection("users")
      .where("role", "==", "customer")
      .get();
    const customers = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt ? doc.data().createdAt.toDate() : null,
    }));
    console.log(`Backend /api/customers: Found ${customers.length} customers.`);
    res.json({
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Backend /api/customers: Error fetching customers:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch customer data" });
  } finally {
    console.log("--- /api/customers Request End ---");
  }
});

// --- Order Routes (Modified) ---

app.post("/api/orders", async (req, res) => {
  console.log("\n--- /api/orders POST Request Start ---");
  try {
    const { contact, delivery, payment, cartItems, totalCost, userId, orderNote } =
      req.body;
    console.log(
      "Backend /api/orders POST: Received order data. User ID:",
      userId
    );

    const orderData = {
      contact,
      delivery,
      payment,
      cartItems,
      totalCost,
      userId: userId || null,
      orderNote: orderNote || "",
      status: "new",
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    };

    console.log(
      "Backend /api/orders POST: Attempting to add order to Firestore."
    );
    const orderRef = await db.collection("orders").add(orderData);
    console.log(
      `Backend /api/orders POST: Order ${orderRef.id} added to Firestore.`
    );

    if (userId && totalCost !== undefined && totalCost !== null) {
      console.log(
        `Backend /api/orders POST: Updating stats for user UID: ${userId}`
      );
      const userRef = db.collection("users").doc(userId);
      await db.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (userDoc.exists) {
          const currentTotalOrders = userDoc.data().totalOrders || 0;
          const currentTotalRevenue = userDoc.data().totalRevenue || 0;
          transaction.update(userRef, {
            totalOrders: currentTotalOrders + 1,
            totalRevenue: currentTotalRevenue + totalCost,
            lastOrderAt: admin.firestore.FieldValue.serverTimestamp(),
          });
          console.log(
            `Backend /api/orders POST: User stats updated for UID: ${userId}`
          );
        } else {
          console.warn(
            `Backend /api/orders POST: User profile for UID ${userId} not found during transaction to update stats.`
          );
        }
      });
    }

    res.status(201).json({
      success: true,
      orderId: orderRef.id,
      message: "Order received successfully!",
    });
  } catch (error) {
    console.error("Backend /api/orders POST: Order submission error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  } finally {
    console.log("--- /api/orders POST Request End ---");
  }
});

app.get("/api/orders", authMiddleware, async (req, res) => {
  console.log("\n--- /api/orders GET Request Start ---");
  if (req.user.role === "admin") {
    console.log("Backend /api/orders GET: Admin fetching all orders.");
    try {
      const ordersSnapshot = await db.collection("orders").get();
      const orders = ordersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp ? doc.data().timestamp.toDate() : null,
      }));
      orders.sort(
        (a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
      );
      console.log(
        `Backend /api/orders GET: Admin found ${orders.length} orders.`
      );
      res.json({ orders });
    } catch (error) {
      console.error(
        "Backend /api/orders GET: Error fetching all orders:",
        error
      );
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  } else if (
    req.user.role === "customer" ||
    req.user.role === "pending_profile"
  ) {
    // Allow 'pending_profile' to view their orders
    const userId = req.user.uid;
    console.log(
      `Backend /api/orders GET: Customer fetching orders for UID: ${userId}`
    );
    try {
      const ordersSnapshot = await db
        .collection("orders")
        .where("userId", "==", userId)
        .get();
      const orders = ordersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp ? doc.data().timestamp.toDate() : null,
      }));
      orders.sort(
        (a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
      );
      console.log(
        `Backend /api/orders GET: Customer ${userId} found ${orders.length} orders.`
      );
      res.json({ orders });
    } catch (error) {
      console.error(
        "Backend /api/orders GET: Error fetching user's orders:",
        error
      );
      res.status(500).json({ error: "Failed to fetch user's orders" });
    }
  } else {
    console.warn(
      `Backend /api/orders GET: Unauthorized access attempt. User UID: ${req.user?.uid}, Role: ${req.user?.role}`
    );
    return res.status(403).json({
      success: false,
      error: "Forbidden: Not authorized to view orders.",
    });
  }
  console.log("--- /api/orders GET Request End ---");
});

app.put("/api/orders/:orderId", authMiddleware, async (req, res) => {
  console.log("\n--- /api/orders PUT Request Start ---");
  if (req.user.role !== "admin") {
    console.warn(
      `Backend /api/orders PUT: Forbidden access attempt by non-admin UID: ${req.user.uid}, Role: ${req.user.role}`
    );
    return res
      .status(403)
      .json({ success: false, error: "Forbidden: Admins only." });
  }
  const { orderId } = req.params;
  const { status } = req.body;
  console.log(
    `Backend /api/orders PUT: Updating order ${orderId} to status: ${status}`
  );
  try {
    await db.collection("orders").doc(orderId).update({ status });
    console.log(
      `Backend /api/orders PUT: Order ${orderId} status updated successfully.`
    );
    res.json({ success: true, message: "Order status updated." });
  } catch (error) {
    console.error(
      "Backend /api/orders PUT: Error updating order status:",
      error
    );
    res.status(500).json({ error: "Failed to update order status" });
  } finally {
    console.log("--- /api/orders PUT Request End ---");
  }
});

app.delete("/api/orders/:orderId", authMiddleware, async (req, res) => {
  console.log("\n--- /api/orders DELETE Request Start ---");
  const { orderId } = req.params;
  console.log(
    `Backend /api/orders DELETE: Attempting to cancel/delete order: ${orderId}`
  );
  try {
    const orderDoc = await db.collection("orders").doc(orderId).get();

    if (!orderDoc.exists) {
      console.warn(`Backend /api/orders DELETE: Order ${orderId} not found.`);
      return res
        .status(404)
        .json({ success: false, error: "Order not found." });
    }

    const orderData = orderDoc.data();
    if (
      req.user.role === "admin" ||
      (req.user.uid === orderData.userId && orderData.status === "new")
    ) {
      console.log(
        `Backend /api/orders DELETE: User UID ${req.user.uid} is authorized to cancel order ${orderId}.`
      );
      await db
        .collection("orders")
        .doc(orderId)
        .update({ status: "cancelled" });
      console.log(
        `Backend /api/orders DELETE: Order ${orderId} status set to 'cancelled'.`
      );
      res.json({ success: true, message: "Order cancelled successfully." });
    } else {
      console.warn(
        `Backend /api/orders DELETE: Forbidden access attempt for order ${orderId}. User UID: ${req.user.uid}, Role: ${req.user.role}, Order UserID: ${orderData.userId}, Order Status: ${orderData.status}`
      );
      return res.status(403).json({
        success: false,
        error:
          "Forbidden: You can only cancel your own 'new' orders or require admin privileges.",
      });
    }
  } catch (error) {
    console.error("Backend /api/orders DELETE: Error cancelling order:", error);
    res.status(500).json({ success: false, error: "Failed to cancel order." });
  } finally {
    console.log("--- /api/orders DELETE Request End ---");
  }
});

// Basic route to check if server is running
app.get("/", (req, res) => {
  res.send("API is running!");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
//--------------------------------------------//
// import express from "express";
// import path from "path";
// import { fileURLToPath } from "url";
// import cors from "cors";
// import bodyParser from "body-parser";
// import "dotenv/config";
// import admin from "firebase-admin";
// // Initialize Firebase Admin
// // Adjust the path as necessary

// import { createRequire } from "module";
// const require = createRequire(import.meta.url);
// const serviceAccount = require("./config/serviceAccountKey.json");

// // Path settings
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const app = express();
// const port = process.env.PORT || 3001;

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
//   // Optionally include your databaseURL if needed:
//   // databaseURL: process.env.FIREBASE_DATABASE_URL,
// });

// const db = admin.firestore();

// // Consolidated CORS configuration
// const corsOptions = {
//   origin:
//     process.env.NODE_ENV === "production"
//       ? "https://your-production-domain.com"
//       : "http://localhost:5173",
//   methods: ["GET", "POST", "DELETE"],
//   credentials: true,
// };

// app.use(cors(corsOptions));

// // Body parsing middleware
// app.use(bodyParser.json());
// app.use(express.urlencoded({ extended: true }));

// // Static files
// app.use(express.static(path.join(__dirname, "public")));

// // API Endpoints
// import staffRoutes from "./staffRoutes.js";
// app.use("/api", staffRoutes);

// // POST - Create new order using Firebase Admin
// app.post("/api/orders", async (req, res) => {
//   try {
//     const orderRef = await db.collection("orders").add({
//       ...req.body,
//       status: "new",
//       timestamp: admin.firestore.FieldValue.serverTimestamp(),
//     });

//     res.status(201).json({
//       success: true,
//       orderId: orderRef.id,
//       message: "Order received successfully!",
//     });
//   } catch (error) {
//     console.error("Order submission error:", error);
//     res.status(500).json({
//       success: false,
//       error: "Internal server error",
//     });
//   }
// });

// // GET - All orders
// app.get("/api/orders", async (req, res) => {
//   try {
//     const querySnapshot = await db.collection("orders").get();
//     const orders = querySnapshot.docs.map((doc) => ({
//       id: doc.id,
//       ...doc.data(),
//     }));

//     res.json({
//       count: orders.length,
//       orders,
//       serverTime: new Date().toISOString(),
//     });
//   } catch (error) {
//     console.error("Error fetching orders:", error);
//     res.status(500).json({
//       success: false,
//       error: "Failed to fetch orders",
//     });
//   }
// });

// // GET - Single order
// app.get("/api/orders/:orderId", async (req, res) => {
//   try {
//     const orderDoc = await db
//       .collection("orders")
//       .doc(req.params.orderId)
//       .get();
//     if (!orderDoc.exists) {
//       return res.status(404).json({
//         success: false,
//         error: "Order not found",
//       });
//     }
//     res.json({
//       success: true,
//       data: { id: orderDoc.id, ...orderDoc.data() },
//     });
//   } catch (error) {
//     console.error("Error fetching order:", error);
//     res.status(500).json({
//       success: false,
//       error: "Server error",
//     });
//   }
// });

// // DELETE - Cancel order
// app.delete("/api/orders/:orderId", async (req, res) => {
//   try {
//     await db.collection("orders").doc(req.params.orderId).delete();
//     res.json({
//       success: true,
//       message: "Order canceled successfully",
//     });
//   } catch (error) {
//     console.error("Error deleting order:", error);
//     res.status(500).json({
//       success: false,
//       error: "Failed to delete order",
//     });
//   }
// });

// // Client-side routing
// app.get("*", (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "index.html"));
// });

// // Error handling
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({
//     success: false,
//     error: "Internal Server Error",
//   });
// });

// app.listen(port, () => {
//   console.log(
//     `Server running in ${process.env.NODE_ENV || "development"} mode`
//   );
//   console.log(`API: http://localhost:${port}/api`);
//   console.log(`Client: http://localhost:${port}`);
// });
