import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { referencePrice } from '@mftour/shared';
import { Ico } from '@/components/Ico';
import { RouteMapSvg } from '@/components/MapSvg';
import { Quoter } from '@/components/Quoter';
import { RouteInfo } from '@/components/RouteInfo';
import { Scene } from '@/components/Scene';
import { XpCard } from '@/components/XpCard';
import { getCatalog } from '@/lib/catalog';

export const revalidate = 60;

export async function generateStaticParams() {
  const { experiences } = await getCatalog();
  return experiences.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const x = (await getCatalog()).experiences.find((e) => e.slug === slug);
  if (!x) return {};
  return {
    title: `${x.title} · MF Tour`,
    description: `${x.lead} ${x.who}`,
    openGraph: { title: `${x.title} · MF Tour`, description: x.lead, type: 'website' },
  };
}

export default async function ExperienciaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const x = catalog.experiences.find((e) => e.slug === slug);
  if (!x) notFound();
  const r = catalog.routes.find((rt) => rt.key === slug);
  const priceOf = (key: string) => referencePrice(catalog.priceRules.find((p) => p.key === key)).label;
  const price = priceOf(slug);
  const others = catalog.experiences.filter((o) => o.slug !== slug);

  return (
    <>
      <div className="wrap">
        <Link className="crumb" href="/#experiencias" style={{ marginTop: 8 }}>
          <Ico id="i-left" size={16} />
          Todas las experiencias
        </Link>
        <div className="detail-head">
          <span className="mono" style={{ color: 'var(--rojo-osc)' }}>
            {x.eyebrow}
          </span>
          <h1>{x.title}</h1>
          <p className="lead">{x.lead}</p>
        </div>
        <figure className="postal detail-cover" style={{ margin: '24px 0 0' }}>
          <Scene name={slug} />
          <figcaption>
            <span>
              {x.sub}
              {r ? ' · ' + r.road : ''}
            </span>
            <span>Ilustración</span>
          </figcaption>
        </figure>
        <div className="detail-grid">
          <article style={{ display: 'grid', gap: 52 }}>
            <dl className="facts">
              <div>
                <dt>Duración</dt>
                <dd>{x.durShort}</dd>
              </div>
              <div>
                <dt>Desde</dt>
                <dd>${price}</dd>
              </div>
              <div>
                <dt>Grupo</dt>
                <dd>Hasta [N]</dd>
              </div>
            </dl>
            {r && (
              <section aria-labelledby="map-t">
                <h2 className="h3x" id="map-t">
                  <i>A</i>La ruta
                </h2>
                <div className="routes">
                  <div className="map" style={{ borderRight: 0 }}>
                    <RouteMapSvg d={r.d} from={r.from} to={r.to} label={'Mapa: ' + r.title} />
                  </div>
                  <div className="route-info">
                    <RouteInfo r={r} price={price === '[precio]' ? priceOf('otro') : price} />
                  </div>
                </div>
              </section>
            )}
            <section aria-labelledby="rec-t">
              <h2 className="h3x" id="rec-t">
                <i>B</i>El recorrido
              </h2>
              <div className="timeline">
                <ol>
                  {x.moments.map((m, i) => (
                    <li key={i}>
                      <span className="t-time">{m[0]}</span>
                      <div>
                        <h3>{m[1]}</h3>
                        <p>{m[2]}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="mono muted" style={{ marginTop: 12 }}>
                Horarios referenciales · se ajustan a tu grupo
              </p>
            </section>
            <section aria-labelledby="inc-t">
              <h2 className="h3x" id="inc-t">
                <i>C</i>Qué incluye
              </h2>
              <ul className="incl">
                {x.incl.map((i) => (
                  <li key={i}>
                    <Ico id="i-check" size={16} />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </section>
          </article>
          <aside className="detail-aside" id="reservar" aria-label="Reservar esta experiencia">
            <Quoter preset={slug} />
          </aside>
        </div>
        <section className="section" aria-labelledby="more-t" style={{ paddingBottom: 20 }}>
          <div className="sec-head">
            <div className="sec-idx">
              <b>+</b>
              <span>Más salidas</span>
            </div>
            <h2 id="more-t">
              Otras <em>experiencias.</em>
            </h2>
          </div>
          <div className="xp-row noscroll">
            {others.map((o) => (
              <XpCard key={o.slug} x={o} n={catalog.experiences.indexOf(o) + 1} price={priceOf(o.slug)} />
            ))}
          </div>
        </section>
      </div>
      <div className="dbar">
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <small>Desde</small>
          <b>${price}</b>
        </div>
        <a
          className="btn btn-primary"
          style={{ flex: 1 }}
          href="#reservar"
          data-track="click_reservar_experiencia"
        >
          Reservar esta experiencia
        </a>
      </div>
    </>
  );
}
