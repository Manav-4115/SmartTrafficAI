import app from "./src/app.js";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./src/config/database.js";
import cors from "cors";
import authrouter from "./src/routes/auth.routes.js";
import trafficRoutes from "./src/routes/traffic.routes.js";
import signalRoutes from "./src/routes/signal.routes.js";
import express from "express";


dotenv.config();
connectDB();

app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use('/api/auth', authrouter);
app.use("/api/traffic", trafficRoutes);
app.use("/api/signal", signalRoutes);app.listen(3000, () => {
  console.log("Server running on port 3000");
});
