import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true }, // user-selected
  mlCategory: { type: String, default: "" }, // ML predicted
  location: { type: String, required: true },
  severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },
  status: { type: String, enum: ["PENDING", "IN_PROGRESS", "RESOLVED", "REJECTED"], default: "PENDING" },
  mediaUrl: String, // cloudinary URL (photo or video)
  supporters: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  
  // NEW FIELDS FOR RESOLVED IMAGE FUNCTIONALITY
  resolvedImageUrl: {  type: String,  default: null },
  resolvedDate: {  type: Date,  default: null },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User",  default: null },
  resolvedNotes: {  type: String,  maxlength: 1000,  default: ""},
  
  // Track when complaint was last updated
  lastUpdated: {   type: Date,   default: Date.now }
}, { timestamps: true });

// Update lastUpdated field on every save
complaintSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Update lastUpdated field on findOneAndUpdate operations
complaintSchema.pre('findOneAndUpdate', function(next) {
  this.set({ lastUpdated: new Date() });
  next();
});

// Index for better query performance
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ createdBy: 1 });
complaintSchema.index({ resolvedBy: 1 });

export default mongoose.model("Complaint", complaintSchema);