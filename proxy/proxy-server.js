import express from "express";
import fetch from "node-fetch";
import { GoogleAuth } from "google-auth-library";
import path from "path";
import { fileURLToPath } from "url";

// Setup path helpers for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// ✅ Backend Cloud Run service URL (IAP protected)
const USER_BACKEND_URL =
  process.env.USER_BACKEND_URL || "http://staging-perks-api.physiciansweekly.com";

// ✅ IAP OAuth2 Client ID
const USER_IAP_CLIENT_ID =
  process.env.USER_IAP_CLIENT_ID || "769631004204-v50lecanmuuc8t4n3la9rt00en39i3jo.apps.googleusercontent.com";

// Middleware
app.use(express.json());

/**
 * 🔐 Generate ID token for IAP using fetchIdToken
 */
async function getIdToken(audienceClientId) {
  try {
    const auth = new GoogleAuth();
    const client = await auth.getClient();
    const idToken = await client.fetchIdToken(audienceClientId);
    return idToken;
  } catch (error) {
    console.error("❌ Error generating ID token:", error);
    throw error;
  }
}

/**
 * 🔁 Proxy: GET /healths
 * Health check endpoint
 */
app.get("/user/healths", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    console.log(
      "🔗 Proxying health check to:",
      `${USER_BACKEND_URL}/user/healths`
    );

    const response = await fetch(`${USER_BACKEND_URL}/user/healths`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [GET /healths]:", err);
    res.status(500).json({
      success: false,
      message: "Health check proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: GET /protected
 * Protected endpoint that requires JWT
 */
app.get("/user/protected", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    console.log(
      "🔗 Proxying protected route to:",
      `${USER_BACKEND_URL}/user/protected`
    );

    const response = await fetch(`${USER_BACKEND_URL}/user/protected`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [GET /protected]:", err);
    res.status(500).json({
      success: false,
      message: "Protected route proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: POST /login
 * User login endpoint
 */


/**
 * 🔁 Proxy: POST /forgot-password
 * Forgot password endpoint
 */


/**
 * 🔁 Proxy: POST /reset-password
 * Reset password endpoint
 */

/**
 * 🔁 Proxy: GET /users
 * Get paginated users (requires JWT)
 */
app.get("/user/users", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    const page = req.query.page || 1;
    const per_page = req.query.per_page || 10;

    console.log("🔗 Proxying users to:", `${USER_BACKEND_URL}/user/users`);

    const response = await fetch(
      `${USER_BACKEND_URL}/user/users?page=${page}&per_page=${per_page}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [GET /users]:", err);
    res.status(500).json({
      success: false,
      message: "Users proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: GET /fetch-users
 * Fetch users with search and pagination
 */
app.get("/user/fetch-users", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    const search = req.query.search || "";
    const page = req.query.page || 1;
    const per_page = req.query.per_page || 10;

    console.log(
      "🔗 Proxying fetch-users to:",
      `${USER_BACKEND_URL}/user/fetch-users`
    );

    const response = await fetch(
      `${USER_BACKEND_URL}/user/fetch-users?search=${encodeURIComponent(
        search
      )}&page=${page}&per_page=${per_page}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [GET /fetch-users]:", err);
    res.status(500).json({
      success: false,
      message: "Fetch users proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: PUT /update_user/:user_id
 * Update user details
 */
app.put("/user/update_user/:user_id", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);
    const { user_id } = req.params;

    console.log(
      "🔗 Proxying update user to:",
      `${USER_BACKEND_URL}/user/update_user/${user_id}`
    );

    const response = await fetch(
      `${USER_BACKEND_URL}/user/update_user/${user_id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.body),
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [PUT /update_user]:", err);
    res.status(500).json({
      success: false,
      message: "Update user proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: GET /export-users-csv
 * Export users as CSV
 */
app.get("/user/export-users-csv", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    console.log(
      "🔗 Proxying export-users-csv to:",
      `${USER_BACKEND_URL}/user/export-users-csv`
    );

    const response = await fetch(`${USER_BACKEND_URL}/user/export-users-csv`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    // Check if response is CSV or JSON error
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("text/csv")) {
      // Forward CSV response
      const csvData = await response.text();
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        response.headers.get("Content-Disposition") ||
          'attachment; filename="users.csv"'
      );
      res.status(response.status).send(csvData);
    } else {
      // Forward JSON response (likely an error)
      const result = await response.json();
      res.status(response.status).json(result);
    }
  } catch (err) {
    console.error("❌ Proxy Error [GET /export-users-csv]:", err);
    res.status(500).json({
      success: false,
      message: "Export users CSV proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: PATCH /delete-user/:user_id
 * Soft delete user (deactivate)
 */
app.patch("/user/delete-user/:user_id", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);
    const { user_id } = req.params;

    console.log(
      "🔗 Proxying delete user to:",
      `${USER_BACKEND_URL}/user/delete-user/${user_id}`
    );

    const response = await fetch(
      `${USER_BACKEND_URL}/user/delete-user/${user_id}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [PATCH /delete-user]:", err);
    res.status(500).json({
      success: false,
      message: "Delete user proxy error",
      error: err.message,
    });
  }
});

/**
 * 🔁 Proxy: GET /contact-submissions
 * Get contact submissions with pagination and search
 */
app.get("/api/contact-submissions", async (req, res) => {
  try {
    const idToken = await getIdToken(USER_IAP_CLIENT_ID);

    const search = req.query.search || "";
    const page = req.query.page || 1;
    const per_page = req.query.per_page || 10;

    console.log(
      "🔗 Proxying contact-submissions to:",
      `${USER_BACKEND_URL}/api/contact-submissions`
    );

    const response = await fetch(
      `${USER_BACKEND_URL}/api/contact-submissions?search=${encodeURIComponent(
        search
      )}&page=${page}&per_page=${per_page}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    const result = await response.json();
    res.status(response.status).json(result);
  } catch (err) {
    console.error("❌ Proxy Error [GET /contact-submissions]:", err);
    res.status(500).json({
      success: false,
      message: "Contact submissions proxy error",
      error: err.message,
    });
  }
});

/**
 * 🌐 Serve React static frontend
 */
app.use(express.static(path.join(__dirname, "../dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../dist/index.html"));
});

/**
 * 🚀 Start server
 */
app.listen(PORT, () => {
  console.log(`✅ User Proxy + Frontend server running on port ${PORT}`);
  console.log(`📍 Backend URL: ${USER_BACKEND_URL}`);
  console.log(`🔐 IAP Client ID: ${USER_IAP_CLIENT_ID}`);
});
