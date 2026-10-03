import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

console.log(
  '%c> hello, curious one.%c\nPress ` on the page to open the terminal, then try "secrets".',
  'color:#f0a63a;font:600 14px monospace',
  'color:#6cc0f0;font:12px monospace',
);
