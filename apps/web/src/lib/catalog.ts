import { PROTOTYPE_CATALOG, type Catalog } from '@mftour/shared';

/**
 * Catálogo desde la API (ISR, se revalida cada 60 s). Si la API no responde se usan
 * los datos del prototipo, así el sitio nunca queda en blanco.
 */
export async function getCatalog(): Promise<Catalog> {
  const base = process.env.API_URL || 'http://localhost:4101';
  try {
    const res = await fetch(`${base}/catalog`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    return (await res.json()) as Catalog;
  } catch {
    return PROTOTYPE_CATALOG;
  }
}
