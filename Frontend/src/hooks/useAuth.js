import { useAuthStore } from "../store/auth.store.jsx";
import { loginUser, getMe, logoutUser } from "../api/api";

export default function useAuth() {
  const { user, setUser } = useAuthStore(); // ✅ GLOBAL STATE

  // 🔐 Login
  const login = async (data) => {
    await loginUser(data);
    const res = await getMe();
    setUser(res.user);
  };

  // 👤 Get current user
  const fetchUser = async () => {
    try {
      const res = await getMe();
      setUser(res.user);
    } catch {
      setUser(null);
    }
  };

  // 🚪 Logout
  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      console.log("Logout API failed");
    } finally {
      setUser(null);
    }
  };

  return { user, login, logout, fetchUser };
}