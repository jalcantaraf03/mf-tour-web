'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCatalog } from './CatalogProvider';
import { Arrow } from './Ico';

const NAV: [string, string, string][] = [
  ['01', 'Experiencias', '/#experiencias'],
  ['02', 'Traslados', '/#traslados'],
  ['03', 'Rutas', '/#rutas'],
  ['04', 'Cómo reservar', '/#whatsapp'],
  ['05', 'Anfitrión', '/#anfitrion'],
];

export function Topbar() {
  const { catalog } = useCatalog();
  return (
    <div className="topbar">
      <div className="wrap">
        <span>Santiago, Chile</span>
        <span>Traslados privados · Tours de día</span>
        <span>Atención [lun a dom · horario]</span>
        <span className="sp">
          Tel. <span>{catalog.settings.telefono}</span>
        </span>
        <span>
          IG <span>{catalog.settings.instagram}</span>
        </span>
      </div>
    </div>
  );
}

export function Header() {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onLang = (l: string) => {
    if (l === 'es') return;
    // EN / PT quedan para una próxima etapa (next-intl): hoy solo se avisa.
    setToast(l === 'en' ? 'English: [pending]. Coming soon.' : 'Português: [pendente]. Em breve.');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  };
  return (
    <>
      <header className="header">
        <div className="wrap">
          <Link className="logo" href="/" aria-label="MF Tour, ir al inicio">
            <svg aria-hidden="true">
              <use href="#logo" />
            </svg>
            <span className="logo-txt">
              <b>MF Tour</b>
              <small>Traslados y tours</small>
            </span>
          </Link>
          <nav className="nav" aria-label="Principal">
            {NAV.map((n) => (
              <Link key={n[0]} href={n[2]}>
                <i>{n[0]}</i>
                <span>{n[1]}</span>
              </Link>
            ))}
          </nav>
          <div className="lang" role="group" aria-label="Idioma">
            {['es', 'en', 'pt'].map((l) => (
              <button key={l} type="button" aria-pressed={l === 'es'} onClick={() => onLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <Link className="btn btn-primary" href="/cotizar" data-track="click_reservar_header">
            <span>Reservar</span>
            <Arrow />
          </Link>
        </div>
      </header>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
