'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useCatalog } from './CatalogProvider';
import { Arrow, Ico } from './Ico';
import { RouteMapSvg } from './MapSvg';
import { RouteInfo } from './RouteInfo';
import { track } from '@/lib/track';

export function RouteExplorer() {
  const { catalog, price } = useCatalog();
  const [key, setKey] = useState(catalog.routes[0]?.key ?? '');
  const r = catalog.routes.find((x) => x.key === key) ?? catalog.routes[0];
  if (!r) return null;
  const hasXp = catalog.experiences.some((e) => e.slug === r.key);
  return (
    <div className="routes">
      <div className="route-tabs noscroll" role="group" aria-label="Elige una ruta">
        {catalog.routes.map((x) => (
          <button
            type="button"
            key={x.key}
            aria-pressed={x.key === r.key}
            onClick={() => {
              setKey(x.key);
              track('ver_ruta', { ruta: x.key });
            }}
          >
            <Ico id={x.icon} size={16} />
            {x.label}
          </button>
        ))}
      </div>
      <div className="map-body">
        <div className="map">
          <RouteMapSvg key={r.key} d={r.d} from={r.from} to={r.to} label={'Mapa: ' + r.title} />
        </div>
        <div className="route-info" aria-live="polite">
          <RouteInfo r={r} price={price(r.key) === '[precio]' ? price('otro') : price(r.key)}>
            <div>
              <Link
                className="btn btn-ink"
                href={hasXp ? `/experiencias/${r.key}` : '/cotizar/aeropuerto'}
                data-track="click_ruta"
                data-svc={r.key}
              >
                {hasXp ? 'Ver la experiencia' : 'Cotizar este traslado'}
                <Arrow />
              </Link>
            </div>
          </RouteInfo>
        </div>
      </div>
    </div>
  );
}
