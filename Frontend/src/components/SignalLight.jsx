import { motion } from "framer-motion";

export default function SignalLight({ signal }) {
  const getColor = (light) => {
    if (signal === light) {
      if (light === "red") return "bg-red-500 shadow-red-500/50";
      if (light === "yellow") return "bg-yellow-400 shadow-yellow-400/50";
      if (light === "green") return "bg-green-500 shadow-green-500/50";
    }
    return "bg-gray-700";
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-black/40 backdrop-blur-xl rounded-xl">

      {/* RED */}
      <motion.div
        animate={signal === "red" ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
        className={`w-12 h-12 rounded-full ${getColor("red")} shadow-lg`}
      />

      {/* YELLOW */}
      <motion.div
        animate={signal === "yellow" ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
        className={`w-12 h-12 rounded-full ${getColor("yellow")} shadow-lg`}
      />

      {/* GREEN */}
      <motion.div
        animate={signal === "green" ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
        className={`w-12 h-12 rounded-full ${getColor("green")} shadow-lg`}
      />

    </div>
  );
}