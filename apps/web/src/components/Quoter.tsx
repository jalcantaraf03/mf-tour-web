'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  buildWhatsAppMessage,
  formatCLP,
  referencePrice,
  STOP_PLACEHOLDER,
  type ExperienceDto,
  type ServiceDto,
} from '@mftour/shared';
import { useCatalog } from './CatalogProvider';
import { Ico } from './Ico';
import { Bubble, ChatPlayer, type ChatMsg } from './Chat';
import { MiniMap } from './MapSvg';
import { readUtm, track } from '@/lib/track';

type Intent = 'traslado' | 'experiencia';
type S = {
  step: number;
  dir: 'R' | 'L';
  intent: Intent;
  service: string | null;
  xp: string | null;
  aDir: 'hacia' | 'desde';
  origin: string;
  dest: string;
  focus: 'origin' | 'dest' | null;
  date: string;
  time: string;
  pax: number;
  bags: number;
  hours: number;
  flight: string;
  stop: string | null;
  name: string;
  phone: string;
  website: string;
  tried: boolean;
  done: boolean;
  call: boolean;
};

const fresh = (): S => ({
  step: 0,
  dir: 'R',
  intent: 'traslado',
  service: null,
  xp: null,
  aDir: 'hacia',
  origin: '',
  dest: '',
  focus: null,
  date: '',
  time: '',
  pax: 2,
  bags: 2,
  hours: 4,
  flight: '',
  stop: null,
  name: '',
  phone: '',
  website: '',
  tried: false,
  done: false,
  call: false,
});

const norm = (s: string) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
const LIMITS: Record<string, [number, number]> = { pax: [1, 15], bags: [0, 15], hours: [2, 12] };
const STEP_LABELS = ['Paso 1 de 3', 'Paso 2 de 3', 'Paso 3 de 3', 'Resumen'];
const STEP_TITLES = ['¿Qué necesitas?', 'Tu viaje', 'Tus datos', 'Revisa y confirma'];

export type QuoterProps = {
  preset?: string | null;
  onIntent?: (i: Intent) => void;
  anchor?: string;
  flat?: boolean;
  scrollOnStep?: boolean;
};

export function Quoter({ preset = null, onIntent, anchor, flat, scrollOnStep }: QuoterProps) {
  const { catalog, waLink } = useCatalog();
  const { settings, services, experiences, places } = catalog;
  const xpMap = useMemo(
    () => Object.fromEntries(experiences.map((e) => [e.slug, e])) as Record<string, ExperienceDto>,
    [experiences],
  );
  const svMap = useMemo(
    () => Object.fromEntries(services.map((s) => [s.key, s])) as Record<string, ServiceDto>,
    [services],
  );

  const [s, setS] = useState<S>(() => {
    const b = fresh();
    if (preset && xpMap[preset])
      Object.assign(b, {
        step: 1,
        intent: 'experiencia',
        service: 'tour',
        xp: preset,
        dest: xpMap[preset].dest,
      });
    else if (preset && svMap[preset])
      Object.assign(b, { step: 1, service: preset, dest: preset === 'aeropuerto' ? 'Aeropuerto SCL' : '' });
    return b;
  });
  const [pass, setPass] = useState('0000');
  const [minDate, setMinDate] = useState('');
  const [sending, setSending] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    setPass(String(Math.floor(1000 + Math.random() * 8999)));
    setMinDate(new Date().toISOString().slice(0, 10));
  }, []);
  useEffect(() => {
    onIntent?.(s.intent);
  }, [s.intent, onIntent]);

  const isXp = s.intent === 'experiencia';
  const isAir = !isXp && s.service === 'aeropuerto';
  const isHoras = !isXp && s.service === 'horas';
  const label = isXp
    ? s.xp && xpMap[s.xp]
      ? xpMap[s.xp].short
      : 'Experiencia'
    : isAir
      ? s.aDir === 'hacia'
        ? 'Aeropuerto · ida a SCL'
        : 'Aeropuerto · llegada a SCL'
      : s.service && svMap[s.service]
        ? svMap[s.service].label
        : 'Traslado';
  const destShown = isHoras ? 'Por horas · ' + s.hours + ' h' : s.dest;
  const destPoint = isXp && s.xp ? xpMap[s.xp].pt : s.dest;
  const missing: string[] = [];
  if (!s.origin.trim()) missing.push('el origen');
  if (!isHoras && !s.dest.trim()) missing.push('el destino');
  const hasRoute = !!(s.origin.trim() && !isHoras && s.dest.trim());
  const priceKey = (isXp ? s.xp : s.service) || '';
  const rule = catalog.priceRules.find((r) => r.key === priceKey);
  const price = referencePrice(rule, { passengers: s.pax, hasStop: !!s.stop, time: s.time }).label;
  const stopLabel = rule?.stopSurcharge != null ? formatCLP(rule.stopSurcharge) : STOP_PLACEHOLDER;
  const fecha = s.date ? s.date.split('-').reverse().join('-') : '[por definir]';

  const waText = () =>
    buildWhatsAppMessage({
      serviceLabel: label,
      origin: s.origin,
      destinationShown: destShown,
      stop: s.stop,
      date: s.date,
      time: s.time,
      passengers: s.pax,
      bags: s.bags,
      flight: isAir ? s.flight : '',
      priceLabel: price,
      name: s.name,
      phone: s.phone,
    });

  const stopOpts = (() => {
    const r = norm(s.origin + ' ' + s.dest);
    if (r.includes('vina') || r.includes('valpara')) return xpMap.costa?.stops ?? [];
    if (r.includes('nevado') || r.includes('farellones')) return xpMap.nieve?.stops ?? [];
    if (isAir) return ['Mirador del cerro San Cristóbal', 'Café de especialidad', 'Vuelta por el centro'];
    return ['Un mirador en la ruta', 'Una viña cercana', 'Un café en el camino'];
  })();
  const stop = s.stop && stopOpts.includes(s.stop) ? s.stop : null;
  useEffect(() => {
    if (s.stop && !stopOpts.includes(s.stop)) setS((p) => ({ ...p, stop: null }));
  }, [s.stop, stopOpts.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<S>) => setS((p) => ({ ...p, ...patch }));
  const go = (step: number) => {
    setS((p) => ({ ...p, dir: step > p.step ? 'R' : 'L', step, focus: null, tried: false }));
    track('cotizacion_paso', { paso: step + 1, servicio: label });
    if (scrollOnStep)
      rootRef.current?.scrollIntoView({
        block: 'nearest',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
  };
  const ok1 = missing.length === 0;
  const ok2 = !!(s.name.trim() && s.phone.trim());
  const next = () => {
    if (s.step === 1 ? ok1 : ok2) go(s.step + 1);
    else set({ tried: true });
  };

  const pick = (v: string) => {
    const keep = s.origin === 'Aeropuerto SCL' ? '' : s.origin;
    const patch: Partial<S> = xpMap[v]
      ? { intent: 'experiencia', service: 'tour', xp: v, dest: xpMap[v].dest }
      : {
          intent: 'traslado',
          service: v,
          xp: null,
          aDir: 'hacia',
          dest: v === 'aeropuerto' ? 'Aeropuerto SCL' : '',
        };
    set({ ...patch, origin: keep, stop: null });
    track('cotizacion_servicio', { servicio: v });
    go(1);
  };
  const adir = (v: 'hacia' | 'desde') => {
    if (v === 'hacia')
      set({ aDir: 'hacia', dest: 'Aeropuerto SCL', origin: s.origin === 'Aeropuerto SCL' ? '' : s.origin });
    else set({ aDir: 'desde', origin: 'Aeropuerto SCL', dest: s.dest === 'Aeropuerto SCL' ? '' : s.dest });
  };
  const stepBy = (k: 'pax' | 'bags' | 'hours', d: number) => {
    const lim = LIMITS[k];
    const nv = Math.max(lim[0], Math.min(lim[1], s[k] + d));
    if (nv !== s[k]) set({ [k]: nv } as Partial<S>);
  };

  async function confirm(channel: 'whatsapp' | 'llamada') {
    if (sending) return;
    setSending(true);
    const text = waText();
    track(channel === 'whatsapp' ? 'cotizacion_whatsapp' : 'cotizacion_llamada', {
      servicio: label,
      valor: price,
    });
    // La pestaña se abre ya (dentro del clic) para que el navegador no la bloquee; luego guardamos la cotización
    // y recién entonces la mandamos a WhatsApp. Si la API falla, WhatsApp se abre igual.
    const win = channel === 'whatsapp' ? window.open('', '_blank') : null;
    if (win) win.opener = null;
    try {
      await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          intent: s.intent,
          service: isXp ? 'tour' : s.service,
          serviceLabel: label,
          experienceSlug: isXp ? s.xp : null,
          origin: s.origin.trim(),
          destination: destShown.trim(),
          stop: s.stop,
          date: s.date || '',
          time: s.time || '',
          passengers: s.pax,
          bags: s.bags,
          hours: isHoras ? s.hours : null,
          flight: isAir ? s.flight.trim() : '',
          name: s.name.trim(),
          phone: s.phone.trim(),
          channel,
          lang: 'es',
          utm: readUtm(),
          sourcePage: location.pathname,
          website: s.website,
        }),
      });
    } catch {
      /* si la API no responde, seguimos igual */
    }
    if (channel === 'whatsapp') {
      const url = waLink(text);
      if (win) win.location.href = url;
      else window.location.href = url;
    }
    setSending(false);
    set({ done: true, call: channel === 'llamada' });
  }

  const doneScript = useMemo<ChatMsg[]>(() => {
    if (!s.done) return [];
    const first = s.name.trim().split(' ')[0];
    const t = (() => {
      const d = new Date();
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    })();
    return [
      {
        t: 'out',
        time: t,
        wait: 200,
        text: 'Hola MF Tour, quiero reservar: ' + label + ', ' + s.origin + ' → ' + destShown + '.',
      },
      { t: 'typing', wait: 700 },
      {
        t: 'in',
        time: t,
        wait: 1500,
        text: s.call
          ? '¡Hola, ' + first + '! Te llamo en unos minutos para confirmar.'
          : '¡Hola, ' +
            first +
            '! Soy ' +
            settings.anfitrion +
            '. Recibí tu solicitud: te confirmo el valor final y el punto de encuentro en un rato.',
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.done]);

  const sug = (field: 'origin' | 'dest') => {
    if (s.focus !== field) return null;
    const q = field === 'origin' ? s.origin : s.dest;
    const other = field === 'origin' ? s.dest : s.origin;
    const n = norm(q);
    const list = places.filter((l) => l !== other && l !== q && (!n || norm(l).includes(n))).slice(0, 5);
    if (!list.length) return null;
    return (
      <div className="chips" style={{ marginTop: 2 }}>
        {list.map((l) => (
          <button
            type="button"
            className="chip"
            key={l}
            onClick={() => set({ [field]: l, focus: null } as Partial<S>)}
          >
            <Ico id="i-pin" size={14} />
            {l}
          </button>
        ))}
      </div>
    );
  };

  const stepper = (key: 'pax' | 'bags' | 'hours', lbl: string, aria: string) => {
    const id = 'l' + key + uid;
    return (
      <div className="field">
        <span className="lbl" id={id}>
          {lbl}
        </span>
        <div className="stepper" role="group" aria-labelledby={id}>
          <button type="button" onClick={() => stepBy(key, -1)} aria-label={'Quitar ' + aria}>
            <Ico id="i-minus" size={18} />
          </button>
          <output key={s[key]} className="bump" aria-live="polite">
            {s[key]}
            {key === 'hours' ? ' h' : ''}
          </output>
          <button type="button" onClick={() => stepBy(key, 1)} aria-label={'Sumar ' + aria}>
            <Ico id="i-plus" size={18} />
          </button>
        </div>
      </div>
    );
  };

  const tile = (key: string, d: { label: string; sub: string; icon: string }, on: boolean, wide: boolean) => (
    <button
      type="button"
      key={key}
      className={'tile' + (on ? ' on' : '') + (wide ? ' wide' : '')}
      onClick={() => pick(key)}
    >
      <Ico id={d.icon} />
      {wide ? (
        <>
          <b>{d.label}</b>
          <small>{d.sub}</small>
        </>
      ) : (
        <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <b>{d.label}</b>
          <small>{d.sub}</small>
        </span>
      )}
    </button>
  );

  const step0 = (
    <>
      <div className="seg" role="tablist" aria-label="Qué buscas">
        <button type="button" role="tab" aria-selected={!isXp} onClick={() => set({ intent: 'traslado' })}>
          Traslado
        </button>
        <button type="button" role="tab" aria-selected={isXp} onClick={() => set({ intent: 'experiencia' })}>
          Experiencia
        </button>
      </div>
      <div className="tiles fade" key={s.intent}>
        {!isXp
          ? services.map((v) => tile(v.key, v, s.service === v.key, v.key === 'otro'))
          : experiences.map((x) =>
              tile(x.slug, { label: x.short, sub: x.sub, icon: x.icon }, s.xp === x.slug, x.slug === 'city'),
            )}
      </div>
    </>
  );

  const oLabel = isXp ? '¿Dónde te pasamos a buscar?' : isHoras ? 'Punto de partida' : 'Origen';
  const step1 = (
    <>
      <div className="svc">
        <span>{label}</span>
        <button type="button" className="linkbtn" onClick={() => go(0)}>
          Cambiar
        </button>
      </div>
      {isAir && (
        <div className="seg" role="group" aria-label="Sentido del viaje">
          <button type="button" aria-pressed={s.aDir === 'hacia'} onClick={() => adir('hacia')}>
            Hacia el aeropuerto
          </button>
          <button type="button" aria-pressed={s.aDir === 'desde'} onClick={() => adir('desde')}>
            Desde el aeropuerto
          </button>
        </div>
      )}
      <div className="field">
        <label htmlFor={'o' + uid}>{oLabel}</label>
        <input
          className="input"
          id={'o' + uid}
          autoComplete="off"
          placeholder="Comuna o dirección"
          value={s.origin}
          onFocus={() => set({ focus: 'origin' })}
          onChange={(e) => set({ origin: e.target.value })}
        />
        <div>{sug('origin')}</div>
      </div>
      {isXp && s.xp ? (
        <div className="fixed-dest">
          <span style={{ color: 'var(--rojo)' }}>
            <Ico id={xpMap[s.xp].icon} size={20} />
          </span>
          <div>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              Destino
            </div>
            <b>{s.dest}</b>
          </div>
        </div>
      ) : isHoras ? (
        stepper('hours', '¿Cuántas horas?', 'una hora')
      ) : (
        <div className="field">
          <label htmlFor={'d' + uid}>Destino</label>
          <input
            className="input"
            id={'d' + uid}
            autoComplete="off"
            placeholder="Comuna, dirección o lugar"
            value={s.dest}
            onFocus={() => set({ focus: 'dest' })}
            onChange={(e) => set({ dest: e.target.value })}
          />
          <div>{sug('dest')}</div>
        </div>
      )}
      <div>
        {hasRoute && (
          <div className="minimap">
            <MiniMap from={s.origin} to={destPoint} />
            <div className="ends">
              <span>{s.origin}</span>
              <span>{destShown}</span>
            </div>
          </div>
        )}
      </div>
      <div className="grid2">
        <div className="field">
          <label htmlFor={'f' + uid}>Fecha</label>
          <input
            className="input"
            type="date"
            id={'f' + uid}
            value={s.date}
            min={minDate || undefined}
            onFocus={() => set({ focus: null })}
            onChange={(e) => set({ date: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor={'h' + uid}>Hora</label>
          <input
            className="input"
            type="time"
            id={'h' + uid}
            value={s.time}
            onFocus={() => set({ focus: null })}
            onChange={(e) => set({ time: e.target.value })}
          />
        </div>
      </div>
      <div className="grid2">
        {stepper('pax', 'Pasajeros', 'pasajero')}
        {stepper('bags', 'Maletas', 'maleta')}
      </div>
      {isAir && (
        <div className="field">
          <label htmlFor={'v' + uid}>
            Número de vuelo <small>(opcional, para esperarte si se atrasa)</small>
          </label>
          <input
            className="input"
            id={'v' + uid}
            autoComplete="off"
            placeholder="Ej.: LA 123"
            value={s.flight}
            onFocus={() => set({ focus: null })}
            onChange={(e) => set({ flight: e.target.value })}
          />
        </div>
      )}
      <div>
        {!isXp && !isHoras && (
          <div className="stopbox">
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--rojo)' }}>
                <Ico id="i-coffee" />
              </span>
              <div>
                <b style={{ fontSize: 15 }}>Sumar una parada</b>
                <div className="muted" style={{ fontSize: 13 }}>
                  El camino también es parte del paseo.
                </div>
              </div>
            </div>
            <div className="chips">
              {stopOpts.map((o) => (
                <button
                  type="button"
                  className="chip"
                  key={o}
                  aria-pressed={stop === o}
                  onClick={() => set({ stop: stop === o ? null : o })}
                >
                  {o} · +{stopLabel}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <button type="button" className="btn btn-primary btn-block" onClick={next} aria-disabled={!ok1}>
        Continuar <Ico id="i-arrow" size={18} />
      </button>
      <div>
        {s.tried && !ok1 && (
          <p className="hint" role="alert">
            Completa {missing.join(' y ')} para seguir.
          </p>
        )}
      </div>
    </>
  );

  const step2 = (
    <>
      <p className="muted">Solo lo justo para confirmarte por WhatsApp.</p>
      <div className="field">
        <label htmlFor={'n' + uid}>Tu nombre</label>
        <input
          className="input"
          id={'n' + uid}
          autoComplete="given-name"
          placeholder="¿Cómo te llamas?"
          value={s.name}
          onFocus={() => set({ focus: null })}
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={'w' + uid}>Tu WhatsApp</label>
        <div className="prefix">
          <span>+56</span>
          <input
            className="input"
            type="tel"
            inputMode="tel"
            id={'w' + uid}
            autoComplete="tel-national"
            placeholder="9 1234 5678"
            value={s.phone}
            onFocus={() => set({ focus: null })}
            onChange={(e) => set({ phone: e.target.value })}
          />
        </div>
      </div>
      {/* Honeypot: invisible para personas; los bots lo completan y la API descarta el envío. */}
      <input
        className="sr-only"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        name="website"
        value={s.website}
        onChange={(e) => set({ website: e.target.value })}
      />
      <button type="button" className="btn btn-primary btn-block" onClick={next} aria-disabled={!ok2}>
        Ver resumen <Ico id="i-arrow" size={18} />
      </button>
      <div>
        {s.tried && !ok2 && (
          <p className="hint" role="alert">
            Falta tu nombre o tu WhatsApp.
          </p>
        )}
      </div>
    </>
  );

  const rows: [string, string | number][] = [
    ['Fecha', fecha],
    ['Hora', s.time || '[por definir]'],
    ['Pasajeros', s.pax],
    ['Maletas', s.bags],
  ];
  if (isAir && s.flight.trim()) rows.push(['Vuelo', s.flight.trim()]);
  rows.push(['Vehículo sugerido', s.pax > 4 || s.bags > 3 ? '[Van · modelo]' : settings.vehiculo]);
  const nowT = (() => {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  })();
  const step3 = s.step === 3 && (
    <>
      <div className="ticket">
        <div className="ticket-top">
          <div className="ticket-svc">
            <span>{label}</span>
            <b className="serif" style={{ fontSize: 15 }}>
              MF Tour
            </b>
          </div>
          <div className="ticket-route">
            <i className="dot-o" />
            <b>{s.origin}</b>
            <i className="dot-l" />
            <span className="muted" style={{ fontSize: 13, fontWeight: 600 }}>
              {s.stop ? 'Parada: ' + s.stop : 'Directo, sin paradas'}
            </span>
            <i className="dot-d" />
            <b>{destShown}</b>
          </div>
        </div>
        <div className="perf" aria-hidden="true">
          <i />
        </div>
        <dl className="ticket-rows">
          {rows.map((r) => (
            <div key={r[0]}>
              <dt>{r[0]}</dt>
              <dd>{r[1]}</dd>
            </div>
          ))}
        </dl>
        <div className="ticket-price">
          <small>
            Valor referencial
            <br />
            desde
          </small>
          <b>${price}</b>
        </div>
      </div>
      <a
        className="btn btn-wa btn-block pulse"
        href={waLink(waText())}
        target="_blank"
        rel="noopener"
        onClick={(e) => {
          e.preventDefault();
          void confirm('whatsapp');
        }}
      >
        <Ico id="i-chat" size={20} />
        Confirmar por WhatsApp
      </a>
      <button type="button" className="btn btn-ghost btn-block" onClick={() => void confirm('llamada')}>
        Prefiero que me llamen
      </button>
      <p className="sim-label">
        <Ico id="i-chat" size={14} />
        Así llega tu mensaje a WhatsApp
      </p>
      <div className="chat">
        <Bubble m={{ t: 'out', text: waText(), time: nowT }} />
      </div>
    </>
  );

  const first = s.name.trim().split(' ')[0];
  const done = (
    <>
      <div className="done pop">
        <svg width="80" height="80" viewBox="0 0 88 88" role="img" aria-label="Solicitud enviada">
          <circle cx="44" cy="44" r="40" fill="var(--verde-suave)" stroke="var(--verde)" strokeWidth="3" />
          <path
            className="check"
            d="M28 45 L39 56 L61 33"
            fill="none"
            stroke="var(--verde)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h3 className="serif" style={{ fontSize: 26, fontWeight: 600 }}>
          ¡Listo, {first}!
        </h3>
        <p style={{ fontSize: 17, maxWidth: 320 }}>
          {s.call
            ? `Te llamamos al +56 ${s.phone} en menos de ${settings.minutos} minutos.`
            : `Te respondemos en menos de ${settings.minutos} minutos.`}
        </p>
      </div>
      <p className="sim-label">
        <Ico id="i-chat" size={14} />
        Vista previa de la respuesta
      </p>
      <ChatPlayer script={doneScript} />
      <button type="button" className="btn btn-ghost btn-block" onClick={() => setS(fresh())}>
        Hacer otra cotización
      </button>
    </>
  );

  const stepBody = [step0, step1, step2, step3][s.step];
  return (
    <div ref={rootRef} id={anchor} className={'q' + (flat ? ' flat' : '')}>
      {s.done ? (
        <div className="q-strip">
          <span>Pasaje N.º {pass}</span>
          <i>Enviado</i>
        </div>
      ) : (
        <>
          <div className="q-strip">
            <span>Pasaje N.º {pass}</span>
            <i>Resp. {settings.minutos} min</i>
          </div>
          <div className="q-head">
            <div className="q-top">
              {s.step > 0 && (
                <button
                  type="button"
                  className="q-back"
                  onClick={() => go(Math.max(0, s.step - 1))}
                  aria-label="Volver al paso anterior"
                >
                  <Ico id="i-left" size={20} />
                </button>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span className="q-label">{STEP_LABELS[s.step]}</span>
                <span className="q-title">{STEP_TITLES[s.step]}</span>
              </div>
              {s.step === 0 && (
                <span className="q-online">
                  <i></i>Respuesta en {settings.minutos} min
                </span>
              )}
            </div>
            <div
              className="q-bar"
              role="progressbar"
              aria-label="Avance de la cotización"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={s.step + 1}
            >
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={i <= s.step ? 'on' : ''}></span>
              ))}
            </div>
          </div>
        </>
      )}
      {s.done ? (
        done
      ) : (
        <div className={'q-body ' + (s.dir === 'R' ? 'slideR' : 'slideL')} key={s.step}>
          {stepBody}
        </div>
      )}
    </div>
  );
}
