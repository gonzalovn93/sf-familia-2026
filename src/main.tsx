import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/caveat/600.css';
import '../styles.css';
import App from './App';
import { PhotoProvider } from './lib/photo';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PhotoProvider>
      <App />
    </PhotoProvider>
  </React.StrictMode>,
);

if ((import.meta.env.PROD || new URLSearchParams(window.location.search).get('sw') === '1') && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* private mode or unsupported webview — app still works normally */
    });
  });
}
