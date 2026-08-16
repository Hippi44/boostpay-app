import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { seedUsers } from './api/auth';
import { seedOrders } from './api/orders';
import './styles/global.css';

// Демо-данные создаются один раз при первом запуске — дальше живут в localStorage.
seedUsers();
seedOrders();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/+$/, '')}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
