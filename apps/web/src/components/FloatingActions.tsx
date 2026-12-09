'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCatalog } from './CatalogProvider';
import { Arrow, Ico } from './Ico';
import { ChatPlayer, type ChatMsg } from './Chat';
import { track } from '@/lib/track';

const QUICK = [
  ['Traslado al aeropuerto', 'Hola MF Tour, quiero cotizar un traslado al aeropuerto.'],
  ['Tour a la nieve', 'Hola MF Tour, quiero información del tour a la nieve.'],
  ['Otra consulta', 'Hola MF Tour, tengo una consulta.'],
];

/** Barra fija móvil, botón "¿Hablamos?", teaser y panel de chat de WhatsApp. */
export function FloatingActions() {
  const pathname = usePathname();
  const { catalog, waLink } = useCatalog();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [extra, setExtra] = useState<ChatMsg[]>([]);
  const hideBar = pathname.startsWith('/experiencias') || pathname.startsWith('/cotizar');
  const isHome = pathname === '/';

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        if (sessionStorage.getItem('teaser')) return;
      } catch {
        /* sin storage */
      }
      if (isHome && !open) setTeaser(true);
    }, 7000);
    return () => clearTimeout(id);
  }, [isHome, open]);

  useEffect(() => {
    const onOpen = () => openChat();
    window.addEventListener('mf:open-chat', onOpen);
    return () => window.removeEventListener('mf:open-chat', onOpen);
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const openChat = () => {
    setOpen(true);
    setTeaser(false);
    setExtra([]);
    try {
      sessionStorage.setItem('teaser', '1');
    } catch {
      /* sin storage */
    }
    track('abrir_chat_whatsapp');
  };
  const closeTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem('teaser', '1');
    } catch {
      /* sin storage */
    }
  };
  const quick = (txt: string) => {
    setExtra((e) => [...e, { t: 'out', text: txt, time: 'ahora' }]);
    track('whatsapp_respuesta_rapida', { texto: txt });
    window.open(waLink(txt), '_blank', 'noopener');
  };
  const intro: ChatMsg[] = [
    { t: 'typing', wait: 200 },
    { t: 'in', time: 'ahora', wait: 900, text: 'Hola, soy ' + catalog.settings.anfitrion + ', de MF Tour.' },
    {
      t: 'in',
      time: 'ahora',
      wait: 700,
      text: '¿Qué viaje tienes en mente? Elige una opción o cotiza en la web con el valor al tiro.',
    },
  ];

  return (
    <>
      {!hideBar && (
        <nav className="mbar" aria-label="Acciones rápidas">
          <Link className="btn btn-primary" href="/cotizar" data-track="click_cotizar_barra">
            <span>Cotizar</span>
            <Arrow />
          </Link>
          <button
            type="button"
            className="btn btn-wa pulse"
            onClick={openChat}
            data-track="click_whatsapp_barra"
          >
            <Ico id="i-chat" size={18} />
            WhatsApp
          </button>
        </nav>
      )}
      {teaser && (
        <div className="teaser" id="teaser">
          <b>MF Tour · en línea</b>Hola, soy <span>{catalog.settings.anfitrion}</span>. ¿Te ayudo a cotizar tu
          viaje?
          <button type="button" aria-label="Cerrar" onClick={closeTeaser}>
            <Ico id="i-x" size={16} />
          </button>
        </div>
      )}
      <button
        type="button"
        className="fab pulse"
        onClick={openChat}
        aria-label="Abrir chat de WhatsApp"
        data-track="click_whatsapp_flotante"
      >
        <Ico id="i-chat" size={22} />
        ¿Hablamos?
      </button>
      {open && (
        <div className="wapanel" id="waPanel" role="dialog" aria-label="Chat con MF Tour">
          <div className="chat-head">
            <span className="av">
              <svg aria-hidden="true">
                <use href="#logo" />
              </svg>
            </span>
            <div>
              <b>MF Tour</b>
              <small>
                Responde en menos de <span>{catalog.settings.minutos}</span> min
              </small>
            </div>
            <button type="button" className="close" onClick={() => setOpen(false)} aria-label="Cerrar chat">
              <Ico id="i-x" size={20} />
            </button>
          </div>
          <ChatPlayer script={intro} id="panelChat" extra={extra} />
          <div className="qr">
            {QUICK.map((q) => (
              <button type="button" key={q[0]} onClick={() => quick(q[1])}>
                {q[0]}
              </button>
            ))}
            <Link
              className="btn btn-primary"
              href="/cotizar"
              onClick={() => setOpen(false)}
              style={{ minHeight: 44, fontSize: 14 }}
            >
              Cotizar en la web con valor al tiro
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
