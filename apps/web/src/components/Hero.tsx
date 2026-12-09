'use client';
import { useCallback, useState } from 'react';
import { useCatalog } from './CatalogProvider';
import { Quoter } from './Quoter';
import { CountUp } from './CountUp';
import { HERO_SVG } from '@/lib/hero-svg';

export function Hero() {
  const { catalog } = useCatalog();
  const { settings } = catalog;
  const [intent, setIntent] = useState<'traslado' | 'experiencia'>('traslado');
  const onIntent = useCallback((i: 'traslado' | 'experiencia') => setIntent(i), []);
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="dot"></span>
            <span>Traslados privados y tours</span>
            <span>·</span>
            <span>Desde Santiago</span>
          </div>
          <h1 id="heroTitle">
            Más que un viaje,<em>una experiencia.</em>
          </h1>
          <p className="lead" id="heroLead">
            Del aeropuerto a la cordillera, con <b>{settings.anfitrion}</b> al volante. Cotizas en un minuto y
            confirmas por WhatsApp.
          </p>
          <figure
            className="postal hero-postal"
            data-intent={intent}
            style={{ marginLeft: 0, marginRight: 0 }}
          >
            <div className="sw" aria-hidden="true">
              <svg
                viewBox="0 0 1440 440"
                preserveAspectRatio="xMidYMax slice"
                dangerouslySetInnerHTML={{ __html: HERO_SVG }}
              />
            </div>
            <figcaption>
              <span>Camino a Farellones · Ruta G-21</span>
              <span>Ilustración</span>
            </figcaption>
          </figure>
          <div className="hero-facts">
            <div>
              <CountUp value={settings.rating} />
              <span>Puntaje Google</span>
            </div>
            <div>
              <CountUp value={settings.viajes} />
              <span>Viajes hechos</span>
            </div>
            <div>
              <b>{settings.minutos}</b>
              <span>Min. de respuesta</span>
            </div>
          </div>
        </div>
        <div className="hero-q">
          <Quoter onIntent={onIntent} anchor="cotizar" />
        </div>
      </div>
    </section>
  );
}
