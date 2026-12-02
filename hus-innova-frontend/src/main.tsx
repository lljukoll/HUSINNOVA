import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Apply saved theme before first render to avoid flash
const saved = localStorage.getItem('hus-innova-theme');
if (saved) {
  try {
    const { state } = JSON.parse(saved);
    if (state?.isDark) document.documentElement.classList.add('dark');
  } catch {
    // ignore
  }
}

createRoot(document.getElementById('root')!).render(<App />);
