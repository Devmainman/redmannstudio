import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'motion/react';
import App from './App.jsx';
import { SiteProvider } from './lib/SiteContext.jsx';
import { AuthProvider } from './lib/AuthContext.jsx';
import './styles/global.css';

// Optional Google Analytics 4
const GA = import.meta.env.VITE_GA_ID;
if (GA) {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag('js', new Date());
  window.gtag('config', GA, { anonymize_ip: true });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SiteProvider>
        <AuthProvider>
          <LazyMotion features={domAnimation} strict>
            <App />
          </LazyMotion>
        </AuthProvider>
      </SiteProvider>
    </BrowserRouter>
  </StrictMode>
);
