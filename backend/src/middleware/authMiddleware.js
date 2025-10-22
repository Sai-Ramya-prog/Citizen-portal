// src/middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;
   
 // console.log("Authorization header:", req.headers.authorization); // Debug
  
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
    //  console.log("Token received:", token); // Debug
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //  console.log("Decoded token:", decoded); // Debug
      
      req.user = await User.findById(decoded.id).select("-password");
      
      if (!req.user) {
        return res.status(401).json({ message: "Not authorized, user not found" });
      }

    //  console.log("User found:", req.user); // Debug
      next();
    } catch (err) {
      console.log("Token verification failed:", err.message); // Debug
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    // Moved this inside the else block
    console.log("No token provided"); // Debug
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};