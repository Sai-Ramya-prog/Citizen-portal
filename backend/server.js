import dotenv from "dotenv";
import express from "express";
import cors from "cors";

import authRoutes from "./src/routes/auth.js";
import complaintRoutes from "./src/routes/complaints.js";
import leaderboardRoutes from "./src/routes/leaderboard.js";
import dashboardRoutes from "./src/routes/dashboard.js";
import adminRoutes from './src/routes/admin.js';

import { notFound, errorHandler } from "./src/middleware/errorMiddleware.js";
import connectDB from "./src/config/db.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// api routes
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use('/api/admin', adminRoutes);

// error handlers
app.use(notFound);
app.use(errorHandler);
console.log("hi");
// connect db + start server
connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () =>
    console.log(`server running on port ${process.env.PORT || 5000}`)
  );
});

