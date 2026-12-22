const jwt = require("jsonwebtoken");

async function authCreator(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;
  const token = req.cookies.token || bearerToken;
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized: Please login first or provide a Bearer token",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "user") {
      return res.status(403).json({ message: "You don't have Access!" });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

module.exports = { authCreator };
