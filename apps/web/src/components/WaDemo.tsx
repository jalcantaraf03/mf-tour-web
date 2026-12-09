'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useCatalog } from './CatalogProvider';
import { ChatPlayer, type ChatMsg } from './Chat';
import { Scene } from './Scene';
import { Arrow, Ico } from './Ico';

const STEPS: [string, string, string][] = [
  ['01', 'Cotizas en un minuto', 'Ruta, fecha y pasajeros. Ves el valor referencial al tiro.'],
  ['02', 'Llega tu mensaje armado', 'Con todos los datos del viaje, sin escribir nada.'],
  ['03', 'Te confirmamos en minutos', 'Valor final y punto de encuentro, por el mismo chat.'],
  ['04', 'El día antes, tu vehículo', 'Modelo, patente y la hora exacta en que te pasamos a buscar.'],
];

export function WaDemo() {
  const { catalog, price } = useCatalog();
  const { settings } = catalog;
  const [active, setActive] = useState<number | null>(null);
  const [status, setStatus] = useState('en línea');
  const [replay, setReplay] = useState(0);
  const [started, setStarted] = useState(false);
  const phoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = phoneRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setStarted(true);
      return;
    }
    const io = new IntersectionObserver(
      (en) => {
        if (en[0].isIntersecting) {
          io.disconnect();
          setStarted(true);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const script = useMemo<ChatMsg[]>(() => {
    const p = price('aeropuerto');
    const card = (
      <span className="card">
        <Scene name="aeropuerto" style={{ display: 'block', position: 'relative' }} />
        <span className="c" style={{ display: 'block' }}>
          <b>Reserva confirmada</b>
          <br />
          Providencia → Aeropuerto SCL
          <br />
          Mar 15-12 · 06:30 · 2 pasajeros
          <br />
          <b>Valor final: ${p}</b>
        </span>
      </span>
    );
    const vcard = (
      <span className="card">
        <Scene name="van" style={{ display: 'block', position: 'relative' }} />
        <span className="c" style={{ display: 'block' }}>
          <b>{settings.vehiculo}</b> · patente {settings.patente}
        </span>
      </span>
    );
    return [
      { t: 'day', text: 'Hoy', wait: 300, step: 0 },
      {
        t: 'out',
        time: '21:04',
        step: 1,
        wait: 900,
        text:
          'Hola MF Tour, quiero reservar:\n• Aeropuerto · ida a SCL\n• Providencia → Aeropuerto SCL\n• Mar 15-12, 06:30\n• 2 pasajeros · 2 maletas\n• Vuelo LA 123\n• Valor referencial: desde $' +
          p,
      },
      { t: 'typing', wait: 1100 },
      {
        t: 'in',
        time: '21:09',
        step: 2,
        wait: 1600,
        text: '¡Hola, Ana! Soy ' + settings.anfitrion + ', de MF Tour. Tu traslado queda confirmado:',
      },
      { t: 'in', time: '21:09', wait: 900, card, text: 'Te paso a buscar 06:30 en la puerta.' },
      { t: 'out', time: '21:11', wait: 1300, text: '¡Perfecto! ¿Podemos parar por un café en el camino?' },
      { t: 'typing', wait: 900 },
      { t: 'in', time: '21:12', wait: 1300, text: 'Claro, lo sumamos. Te paso a buscar 10 minutos antes.' },
      { t: 'day', text: 'Lunes 14', wait: 1200, step: 3 },
      {
        t: 'in',
        time: '19:30',
        wait: 600,
        card: vcard,
        text: 'Mañana te paso a buscar a las 06:20. Este es el vehículo.',
      },
      { t: 'out', time: '19:32', wait: 1200, text: '¡Gracias! Nos vemos.' },
    ];
  }, [price, settings.anfitrion, settings.vehiculo, settings.patente]);

  return (
    <div className="wa-sec">
      <div style={{ display: 'grid', gap: 22 }}>
        <ol className="wa-steps" id="waSteps">
          {STEPS.map((s, i) => (
            <li key={s[0]} className={active === 99 || active === i ? 'on' : ''}>
              <span className="n">{s[0]}</span>
              <div>
                <h3>{s[1]}</h3>
                <p>{s[2]}</p>
              </div>
            </li>
          ))}
        </ol>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-ink" href="/cotizar" data-track="click_cotizar_simulacion">
            Probar el cotizador
            <Arrow />
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setReplay((n) => n + 1)}>
            Ver de nuevo
          </button>
        </div>
      </div>
      <div ref={phoneRef}>
        <div className="phone" aria-label="Simulación de una conversación por WhatsApp">
          <div className="phone-in">
            <div className="chat-head">
              <span className="av">
                <svg aria-hidden="true">
                  <use href="#logo" />
                </svg>
              </span>
              <div>
                <b>MF Tour</b>
                <small>{status}</small>
              </div>
            </div>
            {started ? (
              <ChatPlayer script={script} replay={replay} onStep={setActive} onStatus={setStatus} />
            ) : (
              <div className="chat" />
            )}
            <div className="phone-bar" aria-hidden="true">
              <span>Mensaje</span>
              <i>
                <Ico id="i-arrow" size={18} />
              </i>
            </div>
          </div>
        </div>
        <p className="sim-label" style={{ justifyContent: 'center', marginTop: 12 }}>
          Simulación con datos de ejemplo
        </p>
      </div>
    </div>
  );
}
