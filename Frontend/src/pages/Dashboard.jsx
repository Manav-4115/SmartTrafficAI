// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import useAITraffic from "../hooks/useAITraffic";
import TrafficChart from "../components/TrafficChart";
import { publishAITraffic } from "../store/aiTrafficStore";

function Counter({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = value / (800 / 16 || 1);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{count}</span>;
}

export default function Dashboard() {
  const { aiData, history } = useAITraffic();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  const handlePrediction = async () => {
    try {
      const res = await fetch("http://localhost:8000/run-model", {
        method: "POST",
      });
      const result = await res.json();
      const data = result?.data;
      if (data) publishAITraffic(data);
    } catch (err) {
      console.error("Prediction error:", err);
    }
  };

  if (loading) return <div className="text-white p-10">Loading...</div>;

  const vehicles = aiData?.vehicles ?? 0;
  const congestion = aiData?.congestion ?? "NONE";
  const avgWait = aiData?.avgWait ?? 0;

  // ✅ FIXED (INSIDE COMPONENT)
  const lanes = aiData?.lanes || {};
  const max = Math.max(...Object.values(lanes).concat(0));

  return (
    <div className="p-8 text-white min-h-screen bg-gradient-to-br from-black to-gray-900">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">🚦 Smart Traffic Dashboard</h1>
        <button
          onClick={handlePrediction}
          className="bg-blue-500 px-6 py-2 rounded-lg hover:bg-blue-600 transition shadow-lg"
        >
          Run Prediction
        </button>
      </div>

      {/* Main Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card title="Vehicles" value={<Counter value={vehicles} />} color="blue" icon="🚗" />
        <Card title="Congestion" value={congestion} color={congestionColor(congestion)} icon="⚠️" />
        <Card title="Avg Wait" value={<><Counter value={avgWait} />s</>} color="green" icon="⏱️" />
      </div>

      {/* Chart */}
      <div className="mt-10 bg-white/5 p-6 rounded-2xl">
        <TrafficChart data={history} />
      </div>

      {/* 🚦 Signal Cards BELOW GRAPH */}
      <div className="grid md:grid-cols-4 gap-6 mt-10">
        {Object.entries(lanes).length > 0 ? (
          Object.entries(lanes).map(([lane, count]) => (
            <SignalCard key={lane} lane={lane} vehicles={count} max={max} />
          ))
        ) : (
          <div className="col-span-4 text-center text-gray-400">
            No lane data available
          </div>
        )}
      </div>

    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

function SignalCard({ lane, vehicles, max }) {
  const state = getSignalState(vehicles, max);
  const greenTime = getGreenTime(vehicles);

  const styles = {
    RED: "border-red-500 text-red-400",
    GREEN: "border-green-500 text-green-400",
    YELLOW: "border-yellow-400 text-yellow-400",
  };

  const icons = {
    RED: "🔴",
    GREEN: "🟢",
    YELLOW: "🟡",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`p-5 rounded-xl border bg-white/5 ${styles[state]}`}
    >
      <h2 className="text-sm text-gray-400 tracking-widest mb-2">
        {lane.toUpperCase()}
      </h2>

      <div className="text-3xl text-center my-3">
        {icons[state]}
      </div>

      <div className="flex justify-between text-sm mt-2">
        <span>State</span>
        <span>{state}</span>
      </div>

      <div className="flex justify-between text-sm mt-1">
        <span>Vehicles</span>
        <span>{vehicles}</span>
      </div>

      <div className="flex justify-between text-sm mt-1">
        <span>Green Alloc</span>
        <span>{greenTime}s</span>
      </div>
    </motion.div>
  );
}

function Card({ title, value, color, icon }) {
  const styles = {
    blue: "border-blue-400 text-blue-400",
    green: "border-green-400 text-green-400",
    yellow: "border-yellow-400 text-yellow-400",
    red: "border-red-400 text-red-400",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`p-6 rounded-2xl border bg-white/5 ${styles[color]} flex justify-between`}
    >
      <div>
        <p className="text-gray-400">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      <span className="text-5xl">{icon}</span>
    </motion.div>
  );
}

/* ---------------- HELPERS ---------------- */

function congestionColor(level) {
  return { LOW: "green", MEDIUM: "yellow", HIGH: "red" }[level] ?? "blue";
}

function getSignalState(count, max) {
  if (count === max && count > 0) return "GREEN";
  if (count > 0) return "YELLOW";
  return "RED";
}

function getGreenTime(count) {
  return Math.min(60, Math.max(10, count * 2));
}