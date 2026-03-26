import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/api";
import ThreeBackground from "../components/ThreeBackground";
import '../index.css'
export default function Login() {
  const navigate = useNavigate();

  // ✅ State (2-way binding)
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Handle input change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Login function
  const handleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      if (!form.email || !form.password) {
        setError("All fields are required");
        return;
      }

      await loginUser(form);

      navigate("/dashboard");
    } catch (err) {
      setError("Invalid email or password ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen flex items-center justify-center overflow-hidden">

      {/* 🌌 3D Background */}
      <ThreeBackground />

      {/* 🧊 Glass Card */}
      <motion.div
  initial={{ opacity: 0, y: 60 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
  className="z-10 glass p-10 w-96 min-h-[460px] flex flex-col justify-center rounded-2xl shadow-2xl"
>
  <h2 className="authheading text-3xl font-bold mb-8 text-center">
    🚦 Login to Traffic AI
  </h2>

  {/* Error */}
  {error && (
    <p className="text-red-400 text-sm mb-4 text-center">
      {error}
    </p>
  )}

  {/* Form */}
  <div className="flex flex-col gap-4">
    
    <input
      type="email"
      name="email"
      value={form.email}
      onChange={handleChange}
      placeholder="Email"
      className="w-full p-3 bg-black/30 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
    />

    <input
      type="password"
      name="password"
      value={form.password}
      onChange={handleChange}
      placeholder="Password"
      className="w-full p-3 bg-black/30 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
    />

    <button
      onClick={handleLogin}
      className="w-full bg-blue-500 p-3 rounded-lg hover:bg-blue-600 transition font-semibold"
    >
      {loading ? "Logging in..." : "Login"}
    </button>
  </div>

  {/* Register link */}
  <p className="text-center text-gray-400 mt-6 text-sm">
    Don’t have an account?{" "}
    <Link
      to="/register"
      className="text-blue-400 hover:underline"
    >
      Register
    </Link>
  </p>
</motion.div>
    </div>
  );
}