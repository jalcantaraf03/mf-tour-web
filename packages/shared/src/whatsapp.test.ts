import { describe, expect, it } from 'vitest';
import { buildWhatsAppMessage, buildWhatsAppUrl, chileanWhatsAppNumber } from './whatsapp';

/**
 * Copia literal de Quoter.waText() del prototipo aprobado (referencia/index.html),
 * con `this` reemplazado por un objeto de estado equivalente.
 */
function prototypeWaText(ctx: {
  s: {
    date: string;
    time: string;
    origin: string;
    stop: string | null;
    pax: number;
    bags: number;
    flight: string;
    name: string;
    phone: string;
  };
  isAir: boolean;
  label: () => string;
  destShown: () => string;
  price: () => string;
}) {
  const s = ctx.s,
    fecha = s.date ? s.date.split('-').reverse().join('-') : '[por definir]',
    hora = s.time || '[por definir]';
  const l = [
    'Hola MF Tour, quiero reservar:',
    '• Servicio: ' + ctx.label(),
    '• Ruta: ' + s.origin + ' → ' + ctx.destShown(),
  ];
  if (s.stop) l.push('• Parada: ' + s.stop);
  l.push('• Fecha y hora: ' + fecha + ', ' + hora, '• Pasajeros: ' + s.pax + ' · Maletas: ' + s.bags);
  if (ctx.isAir && s.flight.trim()) l.push('• Vuelo: ' + s.flight.trim());
  l.push(
    '• Valor referencial: desde $' + ctx.price(),
    'Soy ' + s.name.trim() + ', mi WhatsApp es +56 ' + s.phone.trim() + '.',
  );
  return l.join('\n');
}

const cases = [
  {
    label: 'Aeropuerto · ida a SCL',
    origin: 'Providencia',
    dest: 'Aeropuerto SCL',
    stop: 'Café de especialidad',
    date: '2026-12-15',
    time: '06:30',
    pax: 2,
    bags: 2,
    flight: ' LA 123 ',
    isAir: true,
    price: '[precio]',
    name: ' Ana ',
    phone: ' 9 1234 5678 ',
  },
  {
    label: 'Evento',
    origin: 'Las Condes',
    dest: 'Pirque',
    stop: null,
    date: '',
    time: '',
    pax: 4,
    bags: 0,
    flight: '',
    isAir: false,
    price: '[precio]',
    name: 'Luis',
    phone: '9 8765 4321',
  },
  {
    label: 'Por horas',
    origin: 'Santiago Centro',
    dest: 'Por horas · 4 h',
    stop: null,
    date: '2026-01-02',
    time: '10:00',
    pax: 1,
    bags: 1,
    flight: '',
    isAir: false,
    price: '35.000',
    name: 'Marta',
    phone: '9 1111 2222',
  },
  {
    label: 'Día de nieve',
    origin: 'Vitacura',
    dest: 'Farellones y Valle Nevado',
    stop: null,
    date: '2026-07-20',
    time: '07:30',
    pax: 6,
    bags: 3,
    flight: 'ignorado',
    isAir: false,
    price: '[precio]',
    name: 'Pedro',
    phone: '9 2222 3333',
  },
];

describe('buildWhatsAppMessage', () => {
  it.each(cases)('es idéntico al texto del prototipo: $label', (c) => {
    const expected = prototypeWaText({
      s: {
        date: c.date,
        time: c.time,
        origin: c.origin,
        stop: c.stop,
        pax: c.pax,
        bags: c.bags,
        flight: c.flight,
        name: c.name,
        phone: c.phone,
      },
      isAir: c.isAir,
      label: () => c.label,
      destShown: () => c.dest,
      price: () => c.price,
    });
    const actual = buildWhatsAppMessage({
      serviceLabel: c.label,
      origin: c.origin,
      destinationShown: c.dest,
      stop: c.stop,
      date: c.date,
      time: c.time,
      passengers: c.pax,
      bags: c.bags,
      flight: c.isAir ? c.flight : '',
      priceLabel: c.price,
      name: c.name,
      phone: c.phone,
    });
    expect(actual).toBe(expected);
  });

  it('arma el mensaje del aeropuerto con el formato esperado', () => {
    const text = buildWhatsAppMessage({
      serviceLabel: 'Aeropuerto · ida a SCL',
      origin: 'Providencia',
      destinationShown: 'Aeropuerto SCL',
      stop: null,
      date: '2026-12-15',
      time: '06:30',
      passengers: 2,
      bags: 2,
      flight: 'LA 123',
      priceLabel: '[precio]',
      name: 'Ana',
      phone: '9 1234 5678',
    });
    expect(text).toBe(
      [
        'Hola MF Tour, quiero reservar:',
        '• Servicio: Aeropuerto · ida a SCL',
        '• Ruta: Providencia → Aeropuerto SCL',
        '• Fecha y hora: 15-12-2026, 06:30',
        '• Pasajeros: 2 · Maletas: 2',
        '• Vuelo: LA 123',
        '• Valor referencial: desde $[precio]',
        'Soy Ana, mi WhatsApp es +56 9 1234 5678.',
      ].join('\n'),
    );
  });

  it('usa [por definir] sin fecha ni hora y omite parada/vuelo vacíos', () => {
    const text = buildWhatsAppMessage({
      serviceLabel: 'Evento',
      origin: 'A',
      destinationShown: 'B',
      passengers: 1,
      bags: 0,
      priceLabel: '[precio]',
      name: 'X',
      phone: '1',
    });
    expect(text).toContain('• Fecha y hora: [por definir], [por definir]');
    expect(text).not.toContain('Parada');
    expect(text).not.toContain('Vuelo');
  });
});

describe('wa.me', () => {
  it('codifica el texto y tolera número vacío', () => {
    expect(buildWhatsAppUrl('', 'Hola MF Tour\n• x')).toBe(
      'https://wa.me/?text=' + encodeURIComponent('Hola MF Tour\n• x'),
    );
    expect(buildWhatsAppUrl('56911112222', 'hi')).toBe('https://wa.me/56911112222?text=hi');
  });
  it('normaliza teléfonos chilenos', () => {
    expect(chileanWhatsAppNumber('9 1234 5678')).toBe('56912345678');
    expect(chileanWhatsAppNumber('+56 9 1234 5678')).toBe('56912345678');
  });
});
