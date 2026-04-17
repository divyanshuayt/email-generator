import jwt from "jsonwebtoken";

export const protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    
    if (!token) {
      return res.status(401).json({ error: "Not authorized, no token provided." });
    }
    
    const jwtSecret = process.env.JWT_SECRET || "fallback_secret_key_123";
    const decoded = jwt.verify(token, jwtSecret);
    
    // Attach user ID to request
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(401).json({ error: "Not authorized, token failed." });
  }
};
