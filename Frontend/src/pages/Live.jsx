// src/pages/Live.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import useSignal from "../hooks/useSignal";
import useAITraffic from "../hooks/useAITraffic";   // ✅ reactive
import SignalLight from "../components/SignalLight";

export default function Live() {
  const { signal, fetchSignal, updateSignal } = useSignal();
  const { aiData }                            = useAITraffic();
  const [mode, setMode]                       = useState("manual");

  useEffect(() => {
    fetchSignal();
  }, []);

  // ✅ AI auto-mode: derive signal from live vehicle count
  useEffect(() => {
    if (mode !== "auto" || !aiData) return;

    const vehicles = aiData.vehicles ?? 0;
    const recommended =
      vehicles > 30 ? "red" :
      vehicles > 15 ? "yellow" : "green";

    updateSignal(recommended);
  }, [aiData, mode]);   // fires every time new AI data arrives

  return (
    <div className="p-8 text-white bg-black min-h-screen">
      <h1 className="text-3xl mb-6">📡 Smart Control Panel</h1>

      <div className="flex gap-10 flex-wrap">
        {/* Signal display */}
        <div className="glass p-6 rounded-xl bg-white/5 border border-white/10">
          <SignalLight signal={signal} />
          <p className="mt-4 text-gray-300">
            Vehicles:{" "}
            <span className="font-bold text-blue-400">
              {aiData?.vehicles ?? 0}
            </span>
          </p>
          <p className="text-gray-300">
            Congestion:{" "}
            <span className="font-bold text-yellow-400">
              {aiData?.congestion ?? "—"}
            </span>
          </p>
        </div>

        {/* Controls */}
        <div className="glass p-6 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-4">
          {/* Mode toggle */}
          <div className="flex gap-3">
            {["manual", "auto"].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 rounded-lg transition capitalize ${
                  mode === m
                    ? "bg-blue-500 text-white"
                    : "border border-white/20 text-gray-300 hover:bg-white/10"
                }`}
              >
                {m === "auto" ? "🤖 AI Mode" : "🎮 Manual"}
              </button>
            ))}
          </div>

          {mode === "auto" && (
            <p className="text-sm text-gray-400">
              Signal is controlled automatically based on AI vehicle count.
            </p>
          )}

          {mode === "manual" && (
            <div className="flex gap-3">
              {[
                { label: "Red",    value: "red",    cls: "bg-red-500 hover:bg-red-600" },
                { label: "Yellow", value: "yellow", cls: "bg-yellow-400 hover:bg-yellow-500 text-black" },
                { label: "Green",  value: "green",  cls: "bg-green-500 hover:bg-green-600" },
              ].map(({ label, value, cls }) => (
                <button
                  key={value}
                  onClick={() => updateSignal(value)}
                  className={`px-4 py-2 rounded-lg transition font-semibold ${cls}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}