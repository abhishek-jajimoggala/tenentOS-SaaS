import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

const read = (key) => JSON.parse(localStorage.getItem(key) || sessionStorage.getItem(key) || "null");

API.interceptors.request.use((config) => {
  const key = config.url.startsWith("/super") ? "tenantos_super" : "tenantos_session";
  const token = read(key)?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errorText = (e) => e.response?.data?.message || "Cannot reach the server";
export default API;