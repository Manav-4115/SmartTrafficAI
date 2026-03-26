import { Router } from "express";
import {
  getSignalStatus,
  changeSignal
} from "../controller/signal.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

router.get("/status", authMiddleware, getSignalStatus);
router.post("/change", authMiddleware, changeSignal);

export default router;