// Q5 – Protected Profile Route (Express.js and JWT)

const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || "super-secret-key";

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  // Correction 2: Guard against an absent or non-string Authorization header.
  if (!authHeader || typeof authHeader !== "string") {
    return res.status(401).json({ error: "Invalid or missing token" });
  }

  // Correction 1: Validate the "Bearer <token>" scheme and extract the token (index 1).
  const parts = authHeader.trim().split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return res.status(401).json({ error: "Invalid or missing token" });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    // Correction 3: Call next() only after token verification succeeds.
    return next();
  } catch (_err) {
    return res.status(401).json({ error: "Invalid or missing token" });
  }
}

app.get("/profile", authenticateToken, (req, res) => {
  const userId = req.user && (req.user.id ?? req.user.sub);
  if (userId === undefined || userId === null) {
    return res.status(401).json({ error: "Invalid or missing token" });
  }

  return res.status(200).json({ id: userId });
});

// Correction 4: Express error-handling middleware must accept four parameters
// (err, req, res, next) and must not leak internal server error details.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err && (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")) {
    return res.status(401).json({ error: "Invalid or missing token" });
  }

  return res.status(500).json({ error: "Internal server error" });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = { app, SECRET };
