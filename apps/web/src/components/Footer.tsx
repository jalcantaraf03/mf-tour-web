import Link from 'next/link';
import { buildWhatsAppUrl, type Catalog } from '@mftour/shared';

export function Footer({ catalog }: { catalog: Catalog }) {
  const { settings, experiences } = catalog;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
            <Link className="logo" href="/" aria-label="MF Tour, inicio">
              <svg aria-hidden="true">
                <use href="#logo" />
              </svg>
              <span className="logo-txt">
                <b>MF Tour</b>
                <small>Traslados y tours</small>
              </span>
            </Link>
            <p style={{ maxWidth: '32ch' }}>
              Traslados privados y tours de día desde Santiago de Chile. Reserva directa con el dueño.
            </p>
          </div>
          <div>
            <h4>Servicios</h4>
            <ul>
              <li>
                <Link href="/cotizar/aeropuerto">Traslado al aeropuerto</Link>
              </li>
              <li>
                <Link href="/cotizar/evento">Eventos y matrimonios</Link>
              </li>
              <li>
                <Link href="/cotizar/empresa">Empresas</Link>
              </li>
              <li>
                <Link href="/cotizar/horas">Por horas</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Experiencias</h4>
            <ul>
              {experiences.map((x) => (
                <li key={x.slug}>
                  <Link href={`/experiencias/${x.slug}`}>{x.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              <li>
                Tel. <span>{settings.telefono}</span>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(settings.whatsapp, 'Hola MF Tour, quiero cotizar un viaje.')}
                  target="_blank"
                  rel="noopener"
                  data-track="click_whatsapp_footer"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                Instagram <span>{settings.instagram}</span>
              </li>
              <li>Santiago, Chile</li>
            </ul>
          </div>
        </div>
        <div className="wordmark" aria-hidden="true">
          MF Tour<em>.</em>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MF Tour</span>
          <span>Más que un viaje, una experiencia</span>
          <span>Pago al llegar o transferencia</span>
        </div>
      </div>
    </footer>
  );
}
