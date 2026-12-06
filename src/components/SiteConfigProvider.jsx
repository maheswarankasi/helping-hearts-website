"use client";

import { createContext, useContext } from 'react';
import { DEFAULT_GLOBAL } from '@/lib/cmsDefaults';

const SiteConfigContext = createContext(DEFAULT_GLOBAL);

export function SiteConfigProvider({ config, children }) {
  return (
    <SiteConfigContext.Provider value={config || DEFAULT_GLOBAL}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext) || DEFAULT_GLOBAL;
}
