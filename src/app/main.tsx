import '@fontsource-variable/plus-jakarta-sans';
import '@/styles/reset.css';
import '@/styles/tokens.css';
import '@/styles/globals.css';
import '@/styles/accessibility.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento #root não encontrado no index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
