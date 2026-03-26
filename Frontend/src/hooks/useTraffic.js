import { getTrafficData, getTrafficHistory } from "../api/api";
import { useTrafficStore } from "../store/traffic.store.jsx";
export default function useTraffic() {
  const { traffic, setTraffic, history, setHistory } = useTrafficStore();

  const fetchTraffic = async () => {
    const data = await getTrafficData();
    setTraffic(data);
  };

  const fetchHistory = async () => {
    const data = await getTrafficHistory();
    setHistory(data);
  };

  return { traffic, history, fetchTraffic, fetchHistory };
}