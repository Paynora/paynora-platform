import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Remove boot loader immediately when this module runs
const bootLoader = document.getElementById('boot-loader');
const rootEl = document.getElementById('root')!;

// Clear the loader, then mount React
if (bootLoader) bootLoader.remove();

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
