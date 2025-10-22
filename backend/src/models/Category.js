import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
  icon: { type: String, default: "" },   // store an icon identifier / classname / svg path
  resolved: { type: Number, default: 0 },
  active: { type: Number, default: 0 }   // active issues count
}, { timestamps: true });

export default mongoose.model("Category", categorySchema);
