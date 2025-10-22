// src/middleware/adminMiddleware.js

// ✅ Middleware to restrict access to admins only
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  res.status(403).json({
    success: false,
    error: 'Access denied. Admin privileges required.',
  });
};

// ✅ Alias (so older code using `adminProtect` still works)
export const adminProtect = adminOnly;
