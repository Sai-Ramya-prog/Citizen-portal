import express from "express";
import { getTopIssues, getDepartments  } from "../controllers/leaderboardController.js";

const router = express.Router();

// GET /api/leaderboard/issues -> returns trending complaints sorted by supporters
router.get("/issues", getTopIssues);

// GET /api/leaderboard/departments -> returns departments with stats (resolved, total, rank, etc.)
router.get("/departments", getDepartments);


export default router;
