import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/textures.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/components.css';
import './styles/screens.css';
import './styles/indicators.css';

// Załamanie tła w szkle (backdrop-filter: url()) działa tylko w Chromium, które jako jedyne ma userAgentData.
if ('userAgentData' in navigator) document.documentElement.dataset.refract = 'on';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
