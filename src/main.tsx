import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root')!;
const bootLoader = document.getElementById('boot-loader');

function showFatal(msg: string) {
  rootEl.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#050B18;color:#fff;font-family:system-ui,sans-serif;">
      <div style="max-width:520px;text-align:center;">
        <h1 style="font-size:20px;margin:0 0 8px;">Startup error</h1>
        <p style="color:#ff8a8a;font-size:13px;word-break:break-word;white-space:pre-wrap;">${msg}</p>
        <p style="color:#9aa4b2;font-size:12px;margin-top:12px;">Check browser console for details.</p>
      </div>
    </div>
  `;
}

window.addEventListener('error', (e) => {
  showFatal(e.message || 'Unknown error');
});

window.addEventListener('unhandledrejection', (e) => {
  const reason = e.reason;
  const msg = typeof reason === 'string' ? reason : reason?.message || JSON.stringify(reason);
  showFatal(msg || 'Unhandled promise rejection');
});

try {
  if (bootLoader) bootLoader.remove();

  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  showFatal(msg);
}
