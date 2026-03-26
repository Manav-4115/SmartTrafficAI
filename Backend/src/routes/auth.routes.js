import { Router } from "express";
import {
  registerController,
  loginController,
  getMeController,
  logoutController
} from "../controller/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const authrouter = Router();

// ✅ Public routes
authrouter.post("/register", registerController);
authrouter.post("/login", loginController);

// ✅ Protected routes
authrouter.get("/getMe", authMiddleware, getMeController);
authrouter.get("/logout", authMiddleware, logoutController);

export default authrouter;