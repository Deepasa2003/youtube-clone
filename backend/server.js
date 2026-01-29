import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import channelRoutes from "./routes/channel.routes.js";

import videoRoutes from "./routes/video.routes.js";


dotenv.config();

// Connect MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("YouTube Clone Backend Running");
});

// Auth routes
app.use("/api/auth", authRoutes);

// Channel routes
app.use("/api/channel", channelRoutes);

app.use("/api/video", videoRoutes);

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

import authMiddleware from "./middleware/auth.middleware.js";

app.get("/api/test/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route working",
    user: req.user
  });
});

