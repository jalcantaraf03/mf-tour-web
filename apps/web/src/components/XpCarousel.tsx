'use client';
import { useRef, type ReactNode } from 'react';
import { Ico } from './Ico';

export function XpCarousel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: number) => {
    const c = ref.current;
    if (!c) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.scrollBy({ left: dir * (c.clientWidth * 0.8), behavior: reduced ? 'auto' : 'smooth' });
  };
  return (
    <>
      <div className="xp-row noscroll" id="xpCarousel" ref={ref}>
        {children}
      </div>
      <div className="row-ctrl">
        <button type="button" aria-label="Anterior" onClick={() => scrollBy(-1)}>
          <Ico id="i-left" size={20} />
        </button>
        <button type="button" aria-label="Siguiente" onClick={() => scrollBy(1)}>
          <Ico id="i-right" size={20} />
        </button>
      </div>
    </>
  );
}
