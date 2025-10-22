import express from "express";
import { getStats, getTrending, getCategories } from "../controllers/dashboardController.js";

const router = express.Router();

// GET /api/dashboard/stats -> returns { totalReports, resolvedReports, inProgress, urgentIssues }
router.get("/stats", getStats);

// GET /api/dashboard/trending -> returns array of trending issues with rank, title, description, location, reports, category, time
router.get("/trending", getTrending);

// GET /api/dashboard/categories -> returns array of categories with { _id, name, description, icon, resolved, active }
router.get("/categories", getCategories);

export default router;
