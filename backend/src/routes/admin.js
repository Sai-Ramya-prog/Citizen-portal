// src/routes/admin.js
import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

import { protect } from '../middleware/authMiddleware.js';
import { adminProtect } from '../middleware/adminMiddleware.js';

import { 
  getAllUsers, 
  getUserById, 
  deleteUser 
} from '../controllers/adminController.js';

import {
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  adminDeleteComplaint,
  uploadResolvedImage, // ✅ Import controller
} from '../controllers/complaintController.js';

import { getAdminStats } from '../controllers/adminDashboardController.js';
import { adminLogin } from '../controllers/adminAuthController.js';

import {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} from '../controllers/departmentController.js';

const router = express.Router();

// 🔐 Authentication
router.post('/login', adminLogin);

// 👥 User Management
router.get('/users', protect, adminProtect, getAllUsers);
router.get('/users/:id', protect, adminProtect, getUserById);
router.delete('/users/:id', protect, adminProtect, deleteUser);

// 📋 Complaint Management
router.get('/complaints', protect, adminProtect, getComplaints);
router.get('/complaints/:id', protect, adminProtect, getComplaintById);
router.patch('/complaints/:id/status', protect, adminProtect, updateComplaintStatus);
router.delete('/complaints/:id', protect, adminProtect, adminDeleteComplaint);

//
// 📌 Admin Resolved Image Upload (Cloudinary)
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

// ✅ New route for resolved image upload
router.post(
  "/complaints/:id/resolved-image",
  protect,
  adminProtect,
  resolvedImageUpload.single("resolvedImage"),
  uploadResolvedImage
);

// 📊 Dashboard
router.get('/dashboard/stats', protect, adminProtect, getAdminStats);

// 🏢 Department Management
router.post('/departments', protect, adminProtect, createDepartment);
router.get('/departments', protect, adminProtect, getAllDepartments);
router.get('/departments/:id', protect, adminProtect, getDepartmentById);
router.patch('/departments/:id', protect, adminProtect, updateDepartment);
router.delete('/departments/:id', protect, adminProtect, deleteDepartment);

export default router;
