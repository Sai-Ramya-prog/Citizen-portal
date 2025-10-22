// src/controllers/adminDashboardController.js
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import Department from '../models/Department.js';

export const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const totalDepartments = await Department.countDocuments();

    res.status(200).json({
      totalUsers,
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      totalDepartments
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin stats', error: error.message });
  }
};
