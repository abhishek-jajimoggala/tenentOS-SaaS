import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadCompanies } from './utils/mockDb'

loadCompanies()
  .catch(() => alert('Start the backend server, then refresh.'))
  .finally(() => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>))
