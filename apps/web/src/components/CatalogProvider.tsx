'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { buildWhatsAppUrl, referencePrice, type Catalog } from '@mftour/shared';

type Ctx = {
  catalog: Catalog;
  /** Precio referencial "desde" de un servicio o experiencia ("35.000" o "[precio]") */
  price: (key: string) => string;
  waLink: (text: string) => string;
};

const CatalogCtx = createContext<Ctx | null>(null);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({
      catalog,
      price: (key) => referencePrice(catalog.priceRules.find((r) => r.key === key)).label,
      waLink: (text) => buildWhatsAppUrl(catalog.settings.whatsapp, text),
    }),
    [catalog],
  );
  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

export function useCatalog(): Ctx {
  const c = useContext(CatalogCtx);
  if (!c) throw new Error('useCatalog fuera de CatalogProvider');
  return c;
}
