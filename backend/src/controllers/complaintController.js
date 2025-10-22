import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import axios from "axios";

/**
 * Create new complaint (with optional ML prediction)
 */
export const createComplaint = async (req, res) => {
  try {
    // console.log("=== Creating Complaint ===");
    // console.log("Request body:", req.body);
    // console.log("Uploaded file:", req.file);

    let mlCategory = "";
    let mlConfidence = 0;
    let mlPredictions = {};

    // Run ML prediction if Cloudinary upload succeeded
    if (req.file && req.file.path) {
      try {
        const response = await axios.post(
          "http://127.0.0.1:5000/predict",
          { imageUrl: req.file.path },
          { headers: { "Content-Type": "application/json" }, timeout: 30000 }
        );

        mlCategory = response.data.predicted_class || "";
        mlConfidence = response.data.confidence || 0;
        mlPredictions = response.data.all_predictions || {};
      } catch (mlErr) {
        console.error("⚠️ ML prediction failed:", mlErr.message);
        console.log("Continuing without ML prediction...");
      }
    }

    const complaint = new Complaint({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      mlCategory,
      mlConfidence,
      mlPredictions,
      location: req.body.location,
      severity: req.body.severity,
      mediaUrl: req.file?.path,
      createdBy: req.user._id,
    });

    await complaint.save();
    await complaint.populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      complaint,
      mlPrediction: {
        category: mlCategory,
        confidence: mlConfidence,
        predictions: mlPredictions,
      },
    });
  } catch (err) {
    console.error("❌ Complaint creation failed:", err.message);
    res.status(500).json({
      success: false,
      error: err.message,
      details: "Check server logs for more information",
    });
  }
};

/**
 * Health check for ML server
 */
export const checkMLHealth = async (req, res) => {
  try {
    const response = await axios.get("http://127.0.0.1:5000/health", {
      timeout: 5000,
    });

    res.json({
      success: true,
      mlServer: response.data,
      message: "ML server is running",
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: "ML server is not responding",
      details: err.message,
    });
  }
};

/**
 * Test ML prediction directly
 */
export const testMLPrediction = async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res
        .status(400)
        .json({ error: "No file uploaded or Cloudinary URL missing" });
    }

    const response = await axios.post(
  "http://127.0.0.1:5000/predict",
  { imageUrl: req.file.path },   // ✅ match Flask key
  { headers: { "Content-Type": "application/json" }, timeout: 30000 }
);


    res.json({
      success: true,
      prediction: response.data,
      cloudinaryUrl: req.file.path,
      message: "ML prediction test successful",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "ML prediction test failed",
      details: err.response?.data || err.message,
    });
  }
};

/**
 * Get all complaints
 */
export const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("createdBy", "name email")
      .populate("resolvedBy", "name email");
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get complaint by ID
 */
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("resolvedBy", "name email");

    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Update complaint status (with optional resolved image upload)
 */
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, resolvedNotes } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    const updateData = { status };

    if (status === "resolved" && req.file?.path) {
      updateData.resolvedImageUrl = req.file.path;
      updateData.resolvedDate = new Date();
      updateData.resolvedBy = req.user._id;
      if (resolvedNotes) updateData.resolvedNotes = resolvedNotes;
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate("createdBy", "name email")
      .populate("resolvedBy", "name email");

    res.json({ success: true, complaint: updatedComplaint });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * Upload resolved image (forces complaint to resolved)
 */
export const uploadResolvedImage = async (req, res) => {
  try {
    if (!req.file?.path) {
      return res
        .status(400)
        .json({ success: false, error: "No image file uploaded" });
    }

    const { resolvedNotes } = req.body;

    const updateData = {
      resolvedImageUrl: req.file.path,
      resolvedDate: new Date(),
      resolvedBy: req.user._id,
      status: "resolved",
    };

    if (resolvedNotes) updateData.resolvedNotes = resolvedNotes;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate("createdBy", "name email")
      .populate("resolvedBy", "name email");

    if (!complaint) {
      return res
        .status(404)
        .json({ success: false, error: "Complaint not found" });
    }

    res.json({
      success: true,
      complaint,
      message: "Resolved image uploaded and complaint marked as resolved",
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * Support complaint (increment supporters)
 */
export const supportComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { $inc: { supporters: 1 } },
      { new: true }
    );
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get logged-in user's complaints
 */
export const getUserComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ createdBy: req.user._id })
      .populate("createdBy", "name email")
      .populate("resolvedBy", "name email");

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Delete complaint (user only)
 */
export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    if (complaint.createdBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this complaint" });
    }

    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Admin delete complaint
 */
export const adminDeleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint deleted successfully by admin" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
