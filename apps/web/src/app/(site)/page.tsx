import Link from 'next/link';
import { referencePrice } from '@mftour/shared';
import { Hero } from '@/components/Hero';
import { Arrow, Ico } from '@/components/Ico';
import { OpenChatButton } from '@/components/OpenChatButton';
import { RouteExplorer } from '@/components/RouteExplorer';
import { Scene } from '@/components/Scene';
import { SectionHead } from '@/components/SectionHead';
import { WaDemo } from '@/components/WaDemo';
import { XpCard } from '@/components/XpCard';
import { XpCarousel } from '@/components/XpCarousel';
import { getCatalog } from '@/lib/catalog';

export const revalidate = 60;

const SPECS: [string, string, string][] = [
  ['01', 'Te maneja el dueño', 'No una app. Siempre la misma persona, con nombre y cara.'],
  ['02', 'Seguimos tu vuelo', 'Si se atrasa, te esperamos en el aeropuerto.'],
  ['03', 'Paradas en la ruta', 'Un mirador, una viña o un café en el camino.'],
  ['04', 'Pago al llegar', 'O por transferencia. Sin cobros por adelantado.'],
];
const TRASLADOS: [string, string, string, string, string][] = [
  [
    'aeropuerto',
    'A',
    'Aeropuerto',
    'Ida o vuelta a SCL. Seguimos tu vuelo y te esperamos con tu nombre.',
    'price',
  ],
  [
    'evento',
    'B',
    'Eventos y matrimonios',
    'Llegas a tiempo y vuelves tranquilo, sin buscar estacionamiento.',
    '',
  ],
  ['empresa', 'C', 'Empresas', 'Ejecutivos y visitas que llegan descansados, con [factura].', ''],
  ['horas', 'D', 'Por horas', 'Un conductor para tu día, con las paradas que quieras.', ''],
];
const STOPS: [string, string, string][] = [
  ['mirador', 'Un mirador', 'Santiago desde arriba, antes de tu vuelo.'],
  ['vinas', 'Una viña en la ruta', 'Camino a la costa, por el valle de Casablanca.'],
  ['city', 'Un café en el centro', 'Para llegar despierto a tu reunión.'],
];

export default async function HomePage() {
  const catalog = await getCatalog();
  const { settings } = catalog;
  const priceOf = (key: string) => referencePrice(catalog.priceRules.find((r) => r.key === key)).label;
  const ticker = catalog.routes.map((r) => (
    <span className="ticker-item" key={r.key}>
      <b>{r.from}</b>→<b>{r.to}</b>
      <i>
        {r.km} · {r.time}
      </i>
    </span>
  ));

  return (
    <>
      <Hero />

      <div className="ticker" aria-label="Rutas frecuentes">
        <div className="ticker-track" id="ticker">
          {ticker}
          {catalog.routes.map((r) => (
            <span className="ticker-item" key={'b' + r.key}>
              <b>{r.from}</b>→<b>{r.to}</b>
              <i>
                {r.km} · {r.time}
              </i>
            </span>
          ))}
        </div>
      </div>

      <div className="wrap">
        <div className="specs">
          {SPECS.map((s) => (
            <div className="spec" key={s[0]}>
              <b className="n">{s[0]}</b>
              <h3>{s[1]}</h3>
              <p>{s[2]}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="section" id="experiencias" aria-labelledby="xp-t">
        <div className="wrap">
          <SectionHead
            idx="01"
            label="Experiencias"
            id="xp-t"
            title={
              <>
                El camino también es <em>parte del paseo.</em>
              </>
            }
          >
            Cinco salidas de un día desde Santiago. Te buscamos en tu puerta y te devolvemos ahí mismo.
          </SectionHead>
          <XpCarousel>
            {catalog.experiences.map((x, i) => (
              <XpCard key={x.slug} x={x} n={i + 1} price={priceOf(x.slug)} />
            ))}
          </XpCarousel>
        </div>
      </section>

      <section className="section" id="traslados" aria-labelledby="tr-t">
        <div className="wrap">
          <SectionHead
            idx="02"
            label="Traslados"
            id="tr-t"
            title={
              <>
                Tu vuelo llega tarde. <em>Nosotros esperamos.</em>
              </>
            }
          >
            Traslados privados punto a punto, con precio referencial antes de dejar tus datos.
          </SectionHead>
          <ul className="tlist">
            {TRASLADOS.map((t) => (
              <li key={t[0]}>
                <Link className="trow" href={`/cotizar/${t[0]}`} data-track="click_servicio" data-svc={t[0]}>
                  <span className="n">{t[1]}</span>
                  <h3>{t[2]}</h3>
                  <p>{t[3]}</p>
                  <Scene name={t[0]} className="thumb" />
                  <span className="pr">
                    {t[4] ? <>Desde ${priceOf(t[0])}</> : 'Cotizar'}
                    <Ico id="i-arrow" size={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="rutas" aria-labelledby="rt-t">
        <div className="wrap">
          <SectionHead
            idx="03"
            label="Rutas"
            id="rt-t"
            title={
              <>
                De la cordillera al mar, <em>en un día.</em>
              </>
            }
          >
            Elige una ruta y mira por dónde vamos, cuánto se demora y dónde vale la pena parar.
          </SectionHead>
          <RouteExplorer />
        </div>
      </section>

      <section className="band" aria-labelledby="stops-t">
        <div className="wrap">
          <SectionHead
            idx="+"
            label="Lo que nos hace distintos"
            id="stops-t"
            title={
              <>
                Tu traslado puede <em>tener una parada.</em>
              </>
            }
          >
            Al cotizar, súmale un desvío corto. Llegar también puede ser parte del viaje.
          </SectionHead>
          <div className="stops3">
            {STOPS.map((s) => (
              <div className="stop3" key={s[0]}>
                <Scene name={s[0]} />
                <div>
                  <h3>{s[1]}</h3>
                  <p>{s[2]}</p>
                </div>
              </div>
            ))}
          </div>
          <div>
            <Link className="btn btn-primary" href="/cotizar" data-track="click_cotizar_paradas">
              Cotizar con parada
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className="section" id="whatsapp" aria-labelledby="wa-t">
        <div className="wrap">
          <SectionHead
            idx="04"
            label="Cómo reservar"
            id="wa-t"
            title={
              <>
                Sin formularios. <em>Todo en un chat.</em>
              </>
            }
          >
            Cotizas en la web y el mensaje llega armado a WhatsApp. Así se ve una reserva de principio a fin.
          </SectionHead>
          <WaDemo />
        </div>
      </section>

      <section className="section" id="anfitrion" aria-labelledby="host-t">
        <div className="wrap">
          <SectionHead
            idx="05"
            label="Anfitrión"
            id="host-t"
            title={
              <>
                Hola, soy <em>{settings.anfitrion}</em>.
              </>
            }
          >
            Antes manejaba para apps de transporte. Ahora manejo para mí, y eso se nota en el trato.
          </SectionHead>
          <div className="host">
            <figure className="postal" style={{ margin: 0 }}>
              <Scene name="van" />
              <figcaption>
                <span>Aquí va la foto real del anfitrión</span>
                <span>Llegadas · SCL</span>
              </figcaption>
            </figure>
            <div className="letter">
              <span className="mono muted">Una nota del anfitrión</span>
              <blockquote>
                «[Una frase tuya en primera persona: por qué te gusta manejar y qué te gusta mostrar de
                Chile.]»
              </blockquote>
              <div className="sign">
                <b>{settings.anfitrion}</b>
                <span>Dueño y conductor · MF Tour</span>
              </div>
              <dl className="spec-table">
                <div>
                  <dt>Años manejando</dt>
                  <dd>[N] años</dd>
                </div>
                <div>
                  <dt>Idiomas</dt>
                  <dd>[Español, inglés…]</dd>
                </div>
                <div>
                  <dt>Viajes en apps</dt>
                  <dd>[N] viajes</dd>
                </div>
                <div>
                  <dt>Vehículo</dt>
                  <dd>{settings.vehiculo}</dd>
                </div>
                <div>
                  <dt>Capacidad</dt>
                  <dd>[N] pasajeros · [N] maletas grandes</dd>
                </div>
                <div>
                  <dt>Extras</dt>
                  <dd>Aire acondicionado [sí] · Sillas de niño [a pedido]</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="resenas" aria-labelledby="rev-t">
        <div className="wrap">
          <SectionHead
            idx="06"
            label="Reseñas"
            id="rev-t"
            title={
              <>
                Lo que cuentan <em>los pasajeros.</em>
              </>
            }
          >
            Reseñas reales de Google e Instagram, con nombre y fecha. [Por completar]
          </SectionHead>
          <div className="quotes" id="reviews">
            {catalog.reviews.map((r, i) => (
              <blockquote className="quote" style={{ margin: 0 }} key={i}>
                <span className="qm" aria-hidden="true">
                  “
                </span>
                <p>{r.text}</p>
                <footer>
                  <span>{r.author}</span>
                  <span>
                    {r.source} · {r.rating != null ? `${r.rating} ★` : '[★ puntaje]'}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="preguntas" aria-labelledby="faq-t">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-idx">
              <b>07</b>
              <span>Preguntas</span>
            </div>
            <h2 id="faq-t">
              Antes de <em>subirte.</em>
            </h2>
            <p>
              ¿Otra duda? <OpenChatButton /> y te respondemos al tiro.
            </p>
          </div>
          <div className="faq" id="faqList">
            {catalog.faqs.map((f, i) => (
              <details key={i}>
                <summary>
                  <i>0{i + 1}</i>
                  <span>{f.question}</span>
                  <Ico id="i-plus" size={22} />
                </summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap">
          <span className="mono" style={{ color: '#F2B6A9' }}>
            Reserva directa · Sin intermediarios
          </span>
          <h2>
            Más que un viaje, <em>una experiencia.</em>
          </h2>
          <p>Cuéntanos a dónde vas. Del resto nos encargamos.</p>
          <div className="actions">
            <Link className="btn btn-primary" href="/cotizar" data-track="click_cotizar_cierre">
              <span>Cotizar ahora</span>
              <Arrow />
            </Link>
            <OpenChatButton className="btn btn-line" track="click_whatsapp_cierre">
              <Ico id="i-chat" size={18} />
              <span>Hablar por WhatsApp</span>
            </OpenChatButton>
          </div>
        </div>
        <Scene name="ridge" className="" style={{}} />
      </section>
    </>
  );
}
