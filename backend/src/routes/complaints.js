// src/routes/complaints.js
import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

import { storage } from "../config/cloudinary.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { fileFilter } from "../middleware/uploadMiddleware.js";

import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  supportComplaint,
  getUserComplaints,
  deleteComplaint,
  uploadResolvedImage, // ✅ Controller function
} from "../controllers/complaintController.js";

const router = express.Router();

//
// 📌 USER UPLOAD (Complaint media)
//
const upload = multer({ storage, fileFilter });

// Create a complaint (with media upload)
router.post(
  "/",
  protect,
  (req, res, next) => {
    upload.single("media")(req, res, (err) => {
      if (err) {
        console.error("Multer/Cloudinary upload failed:", err);
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  createComplaint
);

// Get all complaints
router.get("/", getComplaints);

// Get logged-in user's complaints
router.get("/my", protect, getUserComplaints);

// Get a complaint by ID
router.get("/:id", getComplaintById);

// Delete a complaint (only owner/admin)
router.delete("/:id", protect, deleteComplaint);

// Update complaint status (user/admin depending on controller logic)
router.patch("/:id/status", protect, updateComplaintStatus);

// Support/Upvote a complaint
router.patch("/:id/support", protect, supportComplaint);

//
// 📌 ADMIN UPLOAD (Resolved images)
//
const resolvedImageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "resolved-images",
    allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
    transformation: [
      { width: 1000, height: 1000, crop: "limit" },
      { quality: "auto:good" },
    ],
  },
});

// ✅ Renamed this multer instance so it doesn’t clash with controller
const resolvedImageUpload = multer({
  storage: resolvedImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Please upload only image files"), false);
    }
  },
});

// Admin: update complaint status + upload resolved image
router.put(
  "/admin/complaints/:id/status",
  protect,
  adminOnly,
  resolvedImageUpload.single("resolvedImage"),
  updateComplaintStatus
);

// Route to upload resolved image
router.post(
  "/:id/resolved-image",
  protect,
  adminOnly,
  resolvedImageUpload.single("resolvedImage"),
  uploadResolvedImage // ✅ This is the controller
);

export default router;
