import AppRoutes from "./routes/AppRoutes";
import { useEffect } from "react";
import "../src/index.css";


import { AuthProvider } from "./store/auth.store.jsx";
import { TrafficProvider } from "./store/traffic.store.jsx";


import useAuth from "./hooks/useAuth";


function AppContent() {
  const { fetchUser } = useAuth();

  useEffect(() => {
    fetchUser();
  }, []);

  return <AppRoutes />;
}


export default function App() {
  return (
    <AuthProvider>
      <TrafficProvider>
        <AppContent />
      </TrafficProvider>
    </AuthProvider>
  );
}