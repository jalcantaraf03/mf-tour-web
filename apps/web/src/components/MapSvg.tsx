import { mapSVG, miniMap, PTS } from '@/lib/illustrations';

function parts(svg: string) {
  const open = svg.slice(0, svg.indexOf('>') + 1);
  const attr = (n: string) => new RegExp(`${n}="([^"]*)"`).exec(open)?.[1] ?? '';
  return {
    viewBox: attr('viewBox'),
    label: attr('aria-label'),
    inner: svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')),
  };
}

/** Mapa de la ruta del prototipo (mismo SVG). */
export function RouteMapSvg({ d, from, to, label }: { d: string; from: string; to: string; label: string }) {
  const p = parts(mapSVG(d, null, { from: PTS[from], to: PTS[to], label }));
  return (
    <svg
      viewBox={p.viewBox}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={p.label}
      dangerouslySetInnerHTML={{ __html: p.inner }}
    />
  );
}

export function MiniMap({ from, to }: { from: string; to: string }) {
  const p = parts(miniMap(from, to));
  return (
    <svg
      viewBox={p.viewBox}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={p.label}
      dangerouslySetInnerHTML={{ __html: p.inner }}
    />
  );
}
