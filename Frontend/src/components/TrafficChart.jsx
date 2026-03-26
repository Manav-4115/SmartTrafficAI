// src/components/TrafficChart.jsx
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { motion } from "framer-motion";
import "../index.css";

export default function TrafficChart({ data }) {
  const safeData = Array.isArray(data) && data.length > 0 ? data : [];

  // FIX: compute a padded domain so the line never hugs the top edge.
  // When all values are the same the default domain makes the line invisible
  // at the very ceiling of the chart.
  const values  = safeData.map((d) => d.traffic ?? 0);
  const dataMin = values.length ? Math.min(...values) : 0;
  const dataMax = values.length ? Math.max(...values) : 10;
  const padding = Math.max(Math.ceil((dataMax - dataMin) * 0.3), 5);
  const yMin    = Math.max(0, dataMin - padding);
  const yMax    = dataMax + padding;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-5 mt-6"
    >
      <h2 className="text-xl mb-4">📊 Traffic Trend</h2>

      {safeData.length === 0 ? (
        <div className="flex items-center justify-center h-[300px] text-gray-500 text-sm">
          No data yet — run a prediction to populate the chart.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#aaa" tick={{ fontSize: 11 }} />
            <YAxis stroke="#aaa" domain={[yMin, yMax]} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111",
                border: "none",
                borderRadius: "10px",
                color: "#fff",
              }}
            />
            <defs>
              <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}   />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="traffic"
              stroke="#3b82f6"
              fill="url(#colorTraffic)"
              strokeWidth={3}
              dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </motion.div>
  );
}