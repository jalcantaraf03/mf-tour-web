import type { ReactNode } from 'react';
import type { RouteDto } from '@mftour/shared';

export function RouteInfo({ r, price, children }: { r: RouteDto; price: string; children?: ReactNode }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="shield">{r.shield}</span>
        <span className="mono muted">{r.road}</span>
      </div>
      <h3>{r.title}</h3>
      <dl className="route-stats">
        <div>
          <dt>Distancia</dt>
          <dd>{r.km}</dd>
        </div>
        <div>
          <dt>Tiempo</dt>
          <dd>{r.time}</dd>
        </div>
        <div>
          <dt>Desde</dt>
          <dd>${price}</dd>
        </div>
      </dl>
      <ul className="route-stops">
        {r.stops.map((s, i) => (
          <li key={i}>
            <span>{s[0]}</span>
            {s[1]}
          </li>
        ))}
      </ul>
      <p className="mono muted" style={{ fontSize: '10.5px' }}>
        Distancias y tiempos aproximados · según tráfico y clima
      </p>
      {children}
    </>
  );
}
