// src/hooks/useAITraffic.js
// All pages use this — single source of truth.

import { useEffect, useState } from "react";
import { getAITraffic, getAIHistory, subscribeAITraffic } from "../store/aiTrafficStore";

export default function useAITraffic() {
  const [aiData, setAiData]     = useState(getAITraffic);   // seed from localStorage
  const [history, setHistory]   = useState(getAIHistory);

  useEffect(() => {
    // Subscribe to same-tab updates published via publishAITraffic()
    const unsub = subscribeAITraffic((data, hist) => {
      setAiData(data);
      setHistory(hist);
    });

    // Also handle cross-tab storage events
    const onStorage = () => {
      setAiData(getAITraffic());
      setHistory(getAIHistory());
    };
    window.addEventListener("storage", onStorage);

    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return { aiData, history };
}