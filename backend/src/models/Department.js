import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  rank: { type: Number, default: null },            // 1, 2, 3 ...
  change: { type: Number, default: 0 },             // percent change vs last period
  responseRate: { type: Number, default: 0 },       // e.g. 84 (%)
  avgResponse: { type: String, default: null },     // e.g. "1.2 days"
  resolutionRate: { type: Number, default: 0 },     // e.g. 81 (%)
  resolved: { type: Number, default: 0 },           // resolved count
  total: { type: Number, default: 0 }               // total issues assigned
}, { timestamps: true });

export default mongoose.model("Department", departmentSchema);
