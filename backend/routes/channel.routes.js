import express from "express";
import {
  createChannel,
  getMyChannel,
  getChannelById,
   updateChannel,
} from "../controllers/channel.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import { toggleSubscribe } from "../controllers/channel.controller.js";


const router = express.Router();

// Create channel
router.post("/create", authMiddleware, createChannel);

// Get my channel
router.get("/me", authMiddleware, getMyChannel);

router.put("/update", authMiddleware, updateChannel);

router.post("/subscribe/:id", authMiddleware, toggleSubscribe);



// Get channel by ID (public)
router.get("/:id", getChannelById);

export default router;
