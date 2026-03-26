// src/pages/Results.jsx
import { useEffect, useState } from "react";
import useAITraffic from "../hooks/useAITraffic";
import TrafficChart from "../components/TrafficChart";

export default function Results() {
  const { aiData, history } = useAITraffic();

  // FIX 5: new Date().toLocaleTimeString() evaluated once at render and
  // then frozen. Use a state + interval so the timestamp actually ticks.
  const [timestamp, setTimestamp] = useState(() => new Date().toLocaleTimeString());
  useEffect(() => {
    const id = setInterval(() => setTimestamp(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="p-8 text-white min-h-screen bg-gradient-to-br from-black to-gray-900">
      <h1 className="text-4xl font-bold mb-2">📊 AI Traffic Results</h1>
      <p className="text-gray-400 mb-6">Last updated: {timestamp}</p>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card title="Vehicles"   value={aiData?.vehicles   ?? 0}      color="blue"   />
        <Card title="Congestion" value={aiData?.congestion ?? "—"}    color="yellow" />
        <Card title="Avg Wait"   value={`${aiData?.avgWait ?? 0}s`}   color="green"  />
      </div>

      <TrafficChart data={history} />
    </div>
  );
}

function Card({ title, value, color }) {
  const styles = {
    blue:   "border-blue-400 text-blue-400",
    yellow: "border-yellow-400 text-yellow-400",
    green:  "border-green-400 text-green-400",
  };

  return (
    <div className={`p-5 border rounded-xl bg-white/5 ${styles[color]}`}>
      <p className="text-gray-400">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}