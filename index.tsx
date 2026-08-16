
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { configError } from './services/supabase';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

if (configError) {
  root.render(
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif', color: '#0f172a' }}>
      <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 .5rem' }}>
        HabitFlow no puede arrancar
      </h1>
      <p style={{ margin: '0 0 1rem', color: '#475569' }}>{configError}</p>
      <p style={{ margin: 0, fontSize: '.875rem', color: '#64748b' }}>
        En local: copia <code>.env.example</code> a <code>.env.local</code> y rellenalo.
        En Vercel: Settings &rsaquo; Environment Variables, y vuelve a desplegar.
      </p>
    </div>
  );
} else {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
