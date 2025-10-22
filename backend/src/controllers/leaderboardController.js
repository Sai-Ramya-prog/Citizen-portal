import Complaint from "../models/Complaint.js";
// Remove the Department import since we're calculating dynamically
// import Department from "../models/Department.js";

// Category to Department mapping
const categoryToDepartment = {
  "Garbage Collection": "Waste Management",
  "Pothole/Road Repair": "Roads & Transport",
  "Street Lighting": "Electricity",
  "Water Supply": "Water Supply",
  "Electricity": "Electricity",
  "Drainage/Sewage": "Water Supply",
  "Traffic Signals": "Roads & Transport",
  "Parks & Environment": "Parks & Environment",
  "Public Safety": "Public Safety",
  "Other": "General Services"
};

// Helper function to calculate days between dates
const calculateDaysBetween = (startDate, endDate) => {
  const diffTime = Math.abs(endDate - startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Helper function to calculate average response time
const calculateAverageResponseTime = (complaints) => {
  const responseTimes = [];
  
  complaints.forEach(complaint => {
    // If complaint has been updated from PENDING, calculate response time
    if (complaint.status !== 'PENDING') {
      // Using updatedAt as proxy for first response (in real app, you'd track status changes)
      const responseTime = calculateDaysBetween(complaint.createdAt, complaint.updatedAt);
      if (responseTime > 0) {
        responseTimes.push(responseTime);
      }
    }
  });
  
  if (responseTimes.length === 0) return 0;
  
  const average = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  return Math.round(average * 10) / 10; // Round to 1 decimal place
};

// Calculate dynamic department statistics
const calculateDepartmentStats = async () => {
  try {
    // Get all complaints
    const allComplaints = await Complaint.find({});
    
    // Group complaints by department
    const departmentData = {};
    
    // Initialize departments
    Object.values(categoryToDepartment).forEach(dept => {
      if (!departmentData[dept]) {
        departmentData[dept] = {
          name: dept,
          complaints: [],
          total: 0,
          resolved: 0,
          inProgress: 0,
          pending: 0
        };
      }
    });
    
    // Categorize complaints by department
    allComplaints.forEach(complaint => {
      const department = categoryToDepartment[complaint.category] || "General Services";
      
      if (!departmentData[department]) {
        departmentData[department] = {
          name: department,
          complaints: [],
          total: 0,
          resolved: 0,
          inProgress: 0,
          pending: 0
        };
      }
      
      departmentData[department].complaints.push(complaint);
      departmentData[department].total++;
      
      switch (complaint.status) {
        case 'RESOLVED':
          departmentData[department].resolved++;
          break;
        case 'IN_PROGRESS':
          departmentData[department].inProgress++;
          break;
        case 'PENDING':
          departmentData[department].pending++;
          break;
      }
    });
    
    // Calculate metrics for each department
    const departments = Object.values(departmentData).map(dept => {
      const resolutionRate = dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0;
      const responseRate = dept.total > 0 ? Math.round(((dept.resolved + dept.inProgress) / dept.total) * 100) : 0;
      const avgResponseDays = calculateAverageResponseTime(dept.complaints);
      
      return {
        name: dept.name,
        total: dept.total,
        resolved: dept.resolved,
        inProgress: dept.inProgress,
        pending: dept.pending,
        resolutionRate,
        responseRate,
        avgResponse: avgResponseDays > 0 ? `${avgResponseDays} day${avgResponseDays !== 1 ? 's' : ''}` : 'N/A',
        // Performance score for ranking (higher is better)
        performanceScore: (resolutionRate * 0.4) + (responseRate * 0.4) + (Math.max(0, 10 - avgResponseDays) * 2)
      };
    });
    
    // Filter out departments with no complaints and sort by performance
    const activeDepartments = departments
      .filter(dept => dept.total > 0)
      .sort((a, b) => b.performanceScore - a.performanceScore);
    
    // Add rankings and mock change percentages
    const rankedDepartments = activeDepartments.map((dept, index) => ({
      ...dept,
      rank: index + 1,
      // Mock change percentage (in real app, you'd compare with previous period)
      change: Math.floor(Math.random() * 21) - 10 // Random between -10 and +10
    }));
    
    return rankedDepartments;
    
  } catch (error) {
    console.error('Error calculating department stats:', error);
    throw error;
  }
};

// top issues - matches your original function exactly
export const getTopIssues = async (req, res) => {
  try {
    const issues = await Complaint.find().sort({ supporters: -1 }).limit(10);
    res.json(issues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// department performance - now dynamic instead of from Department model
export const getDepartments = async (req, res) => {
  try {
    const departments = await calculateDepartmentStats();
    res.json(departments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Optional: Get department stats for a specific department
export const getDepartmentById = async (req, res) => {
  try {
    const { departmentName } = req.params;
    const allDepartments = await calculateDepartmentStats();
    const department = allDepartments.find(dept => dept.name === departmentName);
    
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }
    
    res.json(department);
  } catch (err) {
    console.error('Error fetching department by name:', err);
    res.status(500).json({ error: err.message });
  }
};