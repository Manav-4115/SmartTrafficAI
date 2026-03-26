// src/pages/Simulation.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import useSignal from "../hooks/useSignal";
import useAITraffic from "../hooks/useAITraffic";

export default function Simulation() {
  const { signal, fetchSignal } = useSignal();
  const { aiData }              = useAITraffic();
  const [cars, setCars]         = useState([]);

  const STOP_LINE = 75;

  // Initialise cars
  useEffect(() => {
    setCars(
      Array.from({ length: 6 }).map((_, i) => ({
        id:       i,
        position: -20 * i,
        speed:    0.4 + Math.random() * 0.4,
        lane:     i % 2,
        color:    ["bg-blue-500", "bg-red-500", "bg-green-500"][i % 3],
      }))
    );
  }, []);

  // Sync signal every 2s
  useEffect(() => {
    fetchSignal();
    const id = setInterval(fetchSignal, 2000);
    return () => clearInterval(id);
  }, []);

  const multiplier =
    (aiData?.vehicles ?? 0) > 30 ? 1.8 :
    (aiData?.vehicles ?? 0) > 15 ? 1.3 : 1;

  // Movement loop
  useEffect(() => {
    const id = setInterval(() => {
      setCars((prev) =>
        prev.map((car, i) => {
          let newPos  = car.position;
          const front = prev[i - 1];

          if (signal === "red") {
            newPos = newPos < STOP_LINE - 5
              ? newPos + car.speed * 0.4 * multiplier
              : STOP_LINE - 5;
          } else if (signal === "yellow") {
            newPos += car.speed * 0.5 * multiplier;
          } else {
            newPos += car.speed * multiplier;
          }

          if (front && front.position - newPos < 12) newPos = car.position;
          if (newPos > 100) newPos = -20;

          return { ...car, position: newPos };
        })
      );
    }, 50);
    return () => clearInterval(id);
  }, [signal, multiplier]);

  // FIX 3: Tailwind purges dynamic class strings like `bg-${color}-500` at
  // build time because the full class name never appears in source. Use a
  // static lookup map so every class string is present verbatim.
  const SIGNAL_STYLES = {
    red:    { active: "bg-red-500 animate-pulse",    inactive: "bg-gray-600" },
    yellow: { active: "bg-yellow-400 animate-pulse", inactive: "bg-gray-600" },
    green:  { active: "bg-green-500 animate-pulse",  inactive: "bg-gray-600" },
  };

  return (
    <div className="p-6 text-white bg-gradient-to-br from-black to-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">🚗 AI Traffic Simulation</h1>

      {/* AI status */}
      <div className="mb-4 text-lg">
        Traffic Level:{" "}
        <span className="font-bold text-blue-400">
          {aiData?.vehicles ?? 0} vehicles
        </span>
      </div>

      {/* Road */}
      <div className="relative w-full h-72 bg-gray-900 rounded-xl overflow-hidden border border-gray-700 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-black" />
        <div className="absolute w-full h-1 bg-white top-1/2 opacity-70" />
        <div className="absolute left-[75%] w-1 h-full bg-white" />

        {cars.map((car) => (
          <motion.div
            key={car.id}
            animate={{ left: `${car.position}%` }}
            transition={{ ease: "linear", duration: 0.05 }}
            className={`absolute w-14 h-7 rounded-md shadow-xl ${car.color} ${
              car.lane === 0 ? "top-[30%]" : "top-[60%]"
            }`}
          />
        ))}

        {/* Signal light */}
        <div className="absolute right-12 top-6 flex flex-col items-center">
          <div className="w-2 h-20 bg-gray-500" />
          <div className="bg-black p-2 rounded flex flex-col gap-2 shadow-lg">
            {(["red", "yellow", "green"]).map((color) => (
              <div
                key={color}
                className={`w-5 h-5 rounded-full ${
                  signal === color
                    ? SIGNAL_STYLES[color].active
                    : SIGNAL_STYLES[color].inactive
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-lg">
        Signal:{" "}
        <span className={`font-bold ${
          signal === "red"    ? "text-red-400"    :
          signal === "yellow" ? "text-yellow-400" : "text-green-400"
        }`}>
          {signal?.toUpperCase()}
        </span>
      </p>
    </div>
  );
}