import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  Car,
  LogOut
} from "lucide-react";
import useAuth from "../hooks/useAuth";

export default function Sidebar() {
  const { logout, user } = useAuth();

  const linkClass =
    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200";

  const activeClass =
    "bg-gradient-to-r from-blue-500/30 to-blue-600/20 text-white shadow-lg";

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-64 h-screen bg-gradient-to-b from-[#0f172a] to-[#020617] border-r border-white/10 p-5 flex flex-col justify-between"
    >
      
      {/* TOP SECTION */}
      <div>

        {/* Logo */}
        <h2 className="text-2xl mb-8 font-bold text-center tracking-wide glow">
          🚦 Traffic AI
        </h2>

        {/* Navigation */}
        <nav className="flex flex-col gap-2">

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : "hover:bg-white/10"}`
            }
          >
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink
            to="/simulation"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : "hover:bg-white/10"}`
            }
          >
            <Car size={20} />
            Simulation
          </NavLink>

          <NavLink
            to="/results"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : "hover:bg-white/10"}`
            }
          >
            <BarChart3 size={20} />
            Results
          </NavLink>

          <NavLink
            to="/live"
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : "hover:bg-white/10"}`
            }
          >
            <Activity size={20} />
            Live Monitor
          </NavLink>

        </nav>
      </div>

      {/* BOTTOM SECTION */}
      <div className="flex flex-col">

        {/* 👤 USER CARD */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-t-xl bg-white/5 backdrop-blur-lg border border-white/10 border-b-0">
          
          {/* Avatar */}
          <div className="w-11 h-11 rounded-full bg-blue-500 flex items-center justify-center font-bold text-lg">
            {user?.username?.charAt(0)?.toUpperCase() || "U"}
          </div>

          {/* User Info */}
          <div>
            <p className="font-semibold text-base leading-tight">
              {user?.username || "User"}
            </p>
            <p className="text-gray-400 text-sm leading-tight">
              {user?.email || "email@example.com"}
            </p>
          </div>
        </div>

        {/* 🚪 LOGOUT */}
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-b-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition border border-white/10 border-t-0 text-base"
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>

    </motion.div>
  );
}