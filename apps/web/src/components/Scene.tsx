import type { CSSProperties, ReactNode } from 'react';
import { scene } from '@/lib/illustrations';

/** Postal ilustrada del prototipo. El SVG es estático y propio. */
export function Scene({
  name,
  className = '',
  style,
  children,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const html = scene(name);
  const inner = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</svg>'));
  return (
    <div className={('scene ' + className).trim()} style={style}>
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: inner }}
      />
      {children}
    </div>
  );
}
