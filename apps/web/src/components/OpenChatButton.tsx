'use client';
import type { ReactNode } from 'react';

/** Abre el panel de chat de WhatsApp (lo escucha FloatingActions). */
export function OpenChatButton({
  className,
  track,
  children,
}: {
  className?: string;
  track?: string;
  children?: ReactNode;
}) {
  const open = () => window.dispatchEvent(new CustomEvent('mf:open-chat'));
  if (className) {
    return (
      <button type="button" className={className} onClick={open} data-track={track}>
        {children}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="linkbtn"
      onClick={open}
      style={{ padding: 0, minHeight: 0, fontSize: 'inherit', color: 'var(--tinta)' }}
    >
      Escríbenos por WhatsApp
    </button>
  );
}
