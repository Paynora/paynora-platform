import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root')!;

// Remove boot loader once React renders
const observer = new MutationObserver(() => {
  const loader = document.getElementById('boot-loader');
  if (loader && rootEl.children.length > 0 && rootEl.firstElementChild !== loader) {
    loader.remove();
    observer.disconnect();
  }
});
observer.observe(rootEl, { childList: true });

// Fallback: after 4s, if React still hasn't replaced loader, show error
setTimeout(() => {
  const loader = document.getElementById('boot-loader');
  if (loader) {
    const text = loader.querySelector('.text');
    if (text) text.textContent = 'Failed to load. Please refresh.';
  }
}, 4000);

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
