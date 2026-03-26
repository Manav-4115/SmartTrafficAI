import { Router } from "express";
import {
  getTrafficData,
  getTrafficHistory,
  getTrafficPrediction
} from "../controller/traffic.controller.js";
import fetch from "node-fetch";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// 🔒 Protected routes
router.get("/data", authMiddleware, getTrafficData);
router.get("/history", authMiddleware, getTrafficHistory);
router.get("/predict",getTrafficPrediction);

export default router;