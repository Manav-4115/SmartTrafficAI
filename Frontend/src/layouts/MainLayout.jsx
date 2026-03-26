import Sidebar from "../components/Sidebar";
import { motion } from "framer-motion";

export default function MainLayout({ children }) {
  return (  
   <div className="flex min-h-screen bg-[#0f172a] text-white">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="flex-1 p-6 overflow-y-auto"
      >
        {children}
      </motion.div>

    </div>
  );
}