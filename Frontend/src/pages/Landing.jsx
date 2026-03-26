// src/pages/Landing.jsx
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import ThreeBackground from "../components/ThreeBackground";

export default function Landing() {
  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      <ThreeBackground />

      <div className="z-10 text-center px-6">
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-6xl font-bold mb-4"
        >
          🚦 Smart Traffic AI
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-gray-300 mb-8 text-lg"
        >
          Real-time traffic monitoring with AI-based signal optimization
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
          className="flex gap-4 justify-center"
        >
          <Link to="/login">
            <button className="bg-blue-500 px-6 py-3 rounded-xl hover:bg-blue-600 transition">
              Get Started
            </button>
          </Link>
          <Link to="/dashboard">
            <button className="border border-white/30 px-6 py-3 rounded-xl hover:bg-white/10 transition">
              Explore Dashboard
            </button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}