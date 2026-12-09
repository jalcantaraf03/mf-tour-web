import Link from 'next/link';
import { Ico } from './Ico';
import { Quoter } from './Quoter';
import { Scene } from './Scene';
import type { SettingsMap } from '@mftour/shared';

export function CotizarView({ preset, settings }: { preset: string | null; settings: SettingsMap }) {
  return (
    <div className="wrap cot-page">
      <div style={{ display: 'grid', gap: 24, alignContent: 'start' }}>
        <Link className="crumb" href="/">
          <Ico id="i-left" size={16} />
          Volver al inicio
        </Link>
        <h1 className="display" style={{ fontSize: 'clamp(52px,8vw,112px)' }}>
          Cotiza en{' '}
          <span className="serif-i" style={{ color: 'var(--rojo)' }}>
            un minuto.
          </span>
        </h1>
        <p style={{ fontSize: 19, maxWidth: '38ch' }}>
          Una decisión por pantalla. Ves el valor referencial antes de dejar tus datos y confirmas por
          WhatsApp con el mensaje ya escrito.
        </p>
        <dl className="spec-table">
          <div>
            <dt>Datos que pedimos</dt>
            <dd>Solo nombre y WhatsApp</dd>
          </div>
          <div>
            <dt>Paradas</dt>
            <dd>Mirador, viña o café en la ruta</dd>
          </div>
          <div>
            <dt>Pago</dt>
            <dd>Al llegar o por transferencia</dd>
          </div>
          <div>
            <dt>Respuesta</dt>
            <dd>
              En menos de <span>{settings.minutos}</span> minutos
            </dd>
          </div>
        </dl>
        <figure className="postal" style={{ margin: 0 }}>
          <Scene name="aeropuerto" style={{ aspectRatio: '16/7' }} />
          <figcaption>
            <span>Llegadas · Aeropuerto SCL</span>
            <span>Ilustración</span>
          </figcaption>
        </figure>
      </div>
      <div>
        <Quoter preset={preset} scrollOnStep />
      </div>
    </div>
  );
}
