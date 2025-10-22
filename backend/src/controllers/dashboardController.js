import Complaint from "../models/Complaint.js";
import Category from "../models/Category.js";

// stats overview
export const getStats = async (req, res) => {
  try {
    const totalReports = await Complaint.countDocuments();
    const resolvedReports = await Complaint.countDocuments({ status: "RESOLVED" });
    const inProgress = await Complaint.countDocuments({ status: "IN_PROGRESS" });
    const urgentIssues = await Complaint.countDocuments({ severity: "HIGH" });

    res.json({ totalReports, resolvedReports, inProgress, urgentIssues });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// trending issues - now includes mediaUrl
export const getTrending = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .sort({ supporters: -1 })
      .limit(5)
      .populate("createdBy", "name email");

    const trending = complaints.map((c, index) => ({
      id: c._id,
      rank: index + 1,
      title: c.title,
      description: c.description,
      location: c.location,
      reports: c.supporters,
      category: c.category,
      mediaUrl: c.mediaUrl, // Add this line to include the image URL
      severity: c.severity, // Also adding severity for badge display
      time: `${Math.floor((Date.now() - new Date(c.createdAt)) / 3600000)} hours ago`,
    }));

    res.json(trending);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();

    const formatted = categories.map(c => ({
      id: c._id,
      name: c.name,
      description: c.description,
      icon: c.icon, // frontend can map icon string to react-icon
      resolved: c.resolved,
      active: c.active,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};