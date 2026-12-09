'use client';
import { useEffect, useRef } from 'react';

/** Cifra que "sube" al entrar en pantalla (solo si es un número real; los placeholders no se animan). */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return;
    const txt = value.trim();
    if (!/^\d+([.,]\d+)?$/.test(txt)) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          const comma = txt.includes(','),
            dec = (txt.split(/[.,]/)[1] || '').length,
            end = parseFloat(txt.replace(',', '.')),
            t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / 400),
              v = end * (0.6 + 0.4 * (1 - Math.pow(1 - p, 3)));
            let s = v.toFixed(dec);
            if (comma) s = s.replace('.', ',');
            el.textContent = p < 1 ? s : txt;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return <b ref={ref}>{value}</b>;
}
