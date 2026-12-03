import { createContext, useContext, useMemo } from 'react';
import { useFetch } from '../hooks/useFetch';
import { waLink } from '../lib/whatsapp';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const { data, error, loading, reload } = useFetch('/site');
  const value = useMemo(() => {
    const settings = data?.settings || { contact: {}, social: {}, footer: {}, seo: {}, cta: {} };
    const contact = settings.contact || {};
    return {
      settings,
      services: data?.services || [],
      loading,
      error,
      reload,
      /** WhatsApp link with a prefilled message (defaults to the site-wide message). */
      whatsapp: (message) => waLink(contact.whatsappNumber || contact.whatsapp || contact.phone, message ?? contact.whatsappMessage),
    };
  }, [data, error, loading, reload]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
