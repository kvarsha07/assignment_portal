const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ msg: "No token provided, authorization denied" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ msg: "Token required" });

    const secret = process.env.SECRET_KEY;
    if (!secret) {
      return res.status(500).json({ msg: "Server configuration error" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      return res.status(401).json({ msg: "Invalid or expired token" });
    }

    const userId = decoded.userId ?? decoded.id ?? decoded.sub;
    const role = decoded.role ?? decoded.access?.role ?? null;

    if (!userId) {
      return res.status(401).json({ msg: "Invalid token payload" });
    }

    req.user = {
      id: String(userId),
      role: role ? String(role).toLowerCase() : null,
      raw: decoded,
    };

    next();
  } catch (error) {
    console.error("authMiddleware unexpected error:", error);
    return res
      .status(500)
      .json({ msg: "Internal server error", error: error.message });
  }
};

const roleMiddleware = (allowedRoles = []) => {
  const allowed = allowedRoles.map((r) => String(r).toLowerCase());
  return (req, res, next) => {
    try {
      if (!req.user || !req.user.role) {
        return res.status(401).json({ msg: "Unauthorized" });
      }

      const userRole = String(req.user.role).toLowerCase();

      if (!allowed.includes(userRole)) {
        return res
          .status(403)
          .json({ msg: "Forbidden: insufficient permissions" });
      }

      return next();
    } catch (error) {
      return res
        .status(500)
        .json({ msg: "Internal server error", error: error.message });
    }
  };
};

module.exports = { authMiddleware, roleMiddleware };
