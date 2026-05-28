import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import axios from 'axios';

// Dynamically route all API calls to your live backend when deployed on Vercel
axios.interceptors.request.use((config) => {
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8080';
  if (config.url && config.url.startsWith('http://localhost:8080')) {
    config.url = config.url.replace('http://localhost:8080', apiBase);
  }
  return config;
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
