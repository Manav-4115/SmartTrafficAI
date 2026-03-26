import { createContext, useContext, useState } from "react";

const TrafficContext = createContext();

export const TrafficProvider = ({ children }) => {
  const [traffic, setTraffic] = useState(null);
  const [history, setHistory] = useState([]);

  return (
    <TrafficContext.Provider value={{
      traffic,
      setTraffic,
      history,
      setHistory
    }}>
      {children}
    </TrafficContext.Provider>
  );
};

export const useTrafficStore = () => useContext(TrafficContext);