export type WhatsAppMessageInput = {
  /** Etiqueta del servicio, ej. "Aeropuerto · ida a SCL" */
  serviceLabel: string;
  origin: string;
  /** Destino tal como se muestra (en "Por horas" es "Por horas · 4 h") */
  destinationShown: string;
  stop?: string | null;
  /** YYYY-MM-DD o vacío */
  date?: string;
  time?: string;
  passengers: number;
  bags: number;
  /** Solo se incluye si el servicio es aeropuerto */
  flight?: string;
  /** "35.000" o "[precio]" */
  priceLabel: string;
  name: string;
  /** Teléfono sin el +56, como lo escribió la persona */
  phone: string;
};

/** Mensaje de WhatsApp: mismo texto que el prototipo aprobado. */
export function buildWhatsAppMessage(i: WhatsAppMessageInput): string {
  const fecha = i.date ? i.date.split('-').reverse().join('-') : '[por definir]';
  const hora = i.time || '[por definir]';
  const l = [
    'Hola MF Tour, quiero reservar:',
    '• Servicio: ' + i.serviceLabel,
    '• Ruta: ' + i.origin + ' → ' + i.destinationShown,
  ];
  if (i.stop) l.push('• Parada: ' + i.stop);
  l.push('• Fecha y hora: ' + fecha + ', ' + hora, '• Pasajeros: ' + i.passengers + ' · Maletas: ' + i.bags);
  if (i.flight && i.flight.trim()) l.push('• Vuelo: ' + i.flight.trim());
  l.push(
    '• Valor referencial: desde $' + i.priceLabel,
    'Soy ' + i.name.trim() + ', mi WhatsApp es +56 ' + i.phone.trim() + '.',
  );
  return l.join('\n');
}

export function buildWhatsAppUrl(number: string, text: string): string {
  return 'https://wa.me/' + (number || '') + '?text=' + encodeURIComponent(text);
}

/** Número para wa.me a partir de un teléfono chileno escrito por una persona ("9 1234 5678"). */
export function chileanWhatsAppNumber(phone: string): string {
  const d = phone.replace(/\D/g, '');
  return d.startsWith('56') && d.length > 9 ? d : '56' + d;
}
