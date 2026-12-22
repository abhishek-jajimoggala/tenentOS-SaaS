import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // "/acme/login" -> "acme"
  const subdomain = window.location.pathname.split('/')[1];
  if (subdomain) {
    config.headers['x-tenant-subdomain'] = subdomain;
  }

  return config;
});

export default API;