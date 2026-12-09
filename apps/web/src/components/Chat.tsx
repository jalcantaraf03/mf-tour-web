'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ChatMsg = {
  t: 'day' | 'out' | 'in' | 'typing';
  text?: string;
  card?: ReactNode;
  time?: string;
  /** ms de espera antes de mostrar este mensaje (por defecto 900) */
  wait?: number;
  step?: number;
};

export function Ticks() {
  return (
    <svg width="16" height="11" viewBox="0 0 16 11" className="ticks" aria-hidden="true">
      <path
        d="M1 6l3 3 6-7M6 9l1 1 7-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Bubble({ m }: { m: ChatMsg }) {
  if (m.t === 'day') return <div className="daytag">{m.text}</div>;
  if (m.t === 'typing')
    return (
      <div className="typing">
        <i />
        <i />
        <i />
      </div>
    );
  return (
    <div className={'msg ' + m.t}>
      {m.card}
      {m.text}
      <time>
        {m.time}
        {m.t === 'out' && <Ticks />}
      </time>
    </div>
  );
}

/**
 * Simulación de chat estilo WhatsApp: muestra los mensajes con sus esperas y el indicador
 * "escribiendo…". Con prefers-reduced-motion muestra todo de una vez.
 */
export function ChatPlayer({
  script,
  className = 'chat',
  id,
  onStep,
  onStatus,
  replay = 0,
  extra = [],
}: {
  script: ChatMsg[];
  className?: string;
  id?: string;
  onStep?: (n: number) => void;
  onStatus?: (s: string) => void;
  replay?: number;
  extra?: ChatMsg[];
}) {
  const [items, setItems] = useState<ChatMsg[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef({ onStep, onStatus });
  cb.current = { onStep, onStatus };

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setItems(script.filter((m) => m.t !== 'typing'));
      cb.current.onStep?.(99);
      return;
    }
    setItems([]);
    let t = 0;
    for (const m of script) {
      t += m.wait == null ? 900 : m.wait;
      timers.push(
        setTimeout(() => {
          setItems((prev) => {
            const base = prev.filter((x) => x.t !== 'typing');
            return [...base, m];
          });
          cb.current.onStatus?.(m.t === 'typing' ? 'escribiendo…' : 'en línea');
          if (m.step != null) cb.current.onStep?.(m.step);
        }, t),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [script, replay]);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [items, extra.length]);

  return (
    <div className={className} id={id} ref={ref}>
      {[...items, ...extra].map((m, i) => (
        <Bubble key={i} m={m} />
      ))}
    </div>
  );
}
