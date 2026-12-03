import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const SiteContext = createContext(null);

const fallback = {
  contact: { email: 'bookredmann@gmail.com', phone: '08062352619', whatsapp: '2348062352619', instagram: 'redmannstudio', location: 'Lagos, Nigeria' },
  meta: { portfolioCategories: [], packageCategories: [], customServices: [] },
};

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(null);

  const load = () =>
    api('/settings')
      .then(setSettings)
      .catch((e) => setError(e));

  useEffect(() => {
    load();
  }, []);

  return (
    <SiteContext.Provider value={{ settings: settings || fallback, ready: Boolean(settings), error, reload: load }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);

export const whatsappLink = (contact, text = 'Hello REDmann Studios, I would like to make an enquiry.') =>
  `https://wa.me/${contact?.whatsapp || '2348062352619'}?text=${encodeURIComponent(text)}`;
