import axios from "axios";
const API = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
});

// AUTH
export const registerUser = async (data) =>
  (await API.post("/auth/register", data)).data;
export const loginUser = async (data) => (await API.post("/auth/login", data)).data;
export const getMe = async () => (await API.get("/auth/getMe")).data;
export const logoutUser = async () => (await API.get("/auth/logout")).data;

// TRAFFIC
export const getTrafficData = async () => (await API.get("/traffic/data")).data.data;
export const getTrafficHistory = async () => (await API.get("/traffic/history")).data.data;
export const getPrediction = async () => (await API.get("/traffic/predict")).data.data;

// SIGNAL
export const getSignal = async () => (await API.get("/signal/status")).data.signal;
export const changeSignal = async (data) => (await API.post("/signal/change", data)).data;

export default API;