import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// GitHub Pages SPA redirect fallback:
// 404.html redirects to /?p=/original/path&query...
(function restoreSpaPath() {
  const url = new URL(window.location.href);
  const p = url.searchParams.get('p');
  if (!p) return;

  // Remove p param, keep the rest of the query
  url.searchParams.delete('p');
  const restQuery = url.searchParams.toString();

  let restored = p.startsWith('/') ? p : '/' + p;
  if (restQuery) restored += '?' + restQuery;
  if (url.hash) restored += url.hash;

  window.history.replaceState(null, '', restored);
})();

const rootEl = document.getElementById('root')!;
const bootLoader = document.getElementById('boot-loader');
if (bootLoader) bootLoader.remove();

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
