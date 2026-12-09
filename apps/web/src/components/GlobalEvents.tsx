'use client';
import { useEffect } from 'react';
import { captureUtm, track } from '@/lib/track';

/** Mide los clics marcados con data-track y guarda los UTM de la primera visita. */
export function GlobalEvents() {
  useEffect(() => {
    captureUtm();
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement | null)?.closest('[data-track]');
      if (!t) return;
      track(t.getAttribute('data-track') || '', {
        destino: t.getAttribute('href') || '',
        servicio: t.getAttribute('data-svc') || t.getAttribute('data-xp') || '',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
