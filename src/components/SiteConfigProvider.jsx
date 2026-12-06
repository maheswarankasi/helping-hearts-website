"use client";

import { createContext, useContext } from 'react';
import { DEFAULT_GLOBAL } from '@/lib/cmsDefaults';
import { getDefaultProgramsNormalized } from '@/lib/programs';

const SiteConfigContext = createContext(DEFAULT_GLOBAL);
const ProgramsContext = createContext(getDefaultProgramsNormalized());

export function SiteConfigProvider({ config, programs, children }) {
  const safePrograms =
    Array.isArray(programs) && programs.length > 0
      ? programs
      : getDefaultProgramsNormalized();

  return (
    <SiteConfigContext.Provider value={config || DEFAULT_GLOBAL}>
      <ProgramsContext.Provider value={safePrograms}>
        {children}
      </ProgramsContext.Provider>
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext) || DEFAULT_GLOBAL;
}

export function usePrograms() {
  return useContext(ProgramsContext) || getDefaultProgramsNormalized();
}
