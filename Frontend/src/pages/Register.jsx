import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/api";
import ThreeBackground from "../components/ThreeBackground";

export default function Register() {
  const navigate = useNavigate();

  // ✅ State (2-way binding)
  const [form, setForm] = useState({
    username: "",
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

  // ✅ Register function
  const handleRegister = async () => {
    try {
      setLoading(true);
      setError("");

      if (!form.username || !form.email || !form.password) {
        setError("All fields are required");
        return;
      }

      if (form.password.length < 6) {
        setError("Password must be at least 6 characters");
        return;
      }

      await registerUser(form);

      // redirect to login after register
      navigate("/login");
    } catch (err) {
      setError("Registration failed ❌");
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
  className="z-10 glass p-10 w-96 min-h-[500px] flex flex-col justify-center rounded-2xl shadow-2xl"
>
  <h2 className="authheading text-3xl font-bold mb-8 text-center">
    🚦 Create Account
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
      type="text"
      name="username"
      value={form.username}
      onChange={handleChange}
      placeholder="Username"
      className="w-full p-3 bg-black/30 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
    />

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
      onClick={handleRegister}
      className="w-full bg-blue-500 p-3 rounded-lg hover:bg-blue-600 transition font-semibold"
    >
      {loading ? "Creating..." : "Register"}
    </button>
  </div>

  {/* Login link */}
  <p className="text-center text-gray-400 mt-6 text-sm">
    Already have an account?{" "}
    <Link
      to="/login"
      className="text-blue-400 hover:underline"
    >
      Login
    </Link>
  </p>
</motion.div>
    </div>
  );
}