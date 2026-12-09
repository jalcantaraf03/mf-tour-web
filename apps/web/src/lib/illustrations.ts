/**
 * Ilustraciones y mapa del prototipo (referencia/index.html), portados tal cual:
 * generan exactamente el mismo SVG. Se muestran con dangerouslySetInnerHTML desde
 * los componentes <Scene> y <MapSvg>; el contenido es estático y propio, no viene de usuarios.
 */
export type MapOpts = { from?: [number, number]; to?: [number, number]; label?: string };
const esc = (s: unknown) =>
  String(s == null ? '' : s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c as '&']!,
  );

function grad(id: string, a: string, b: string) {
  return (
    '<defs><linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' +
    a +
    '"/><stop offset="1" stop-color="' +
    b +
    '"/></linearGradient></defs><rect width="400" height="260" fill="url(#' +
    id +
    ')"/>'
  );
}
function cap(x: number, y: number, w?: number) {
  w = w || 1;
  return (
    '<path d="M' +
    x +
    ' ' +
    y +
    ' l' +
    -14 * w +
    ' ' +
    16 * w +
    ' l' +
    8 * w +
    ' ' +
    -2 * w +
    ' l' +
    6 * w +
    ' ' +
    6 * w +
    ' l' +
    6 * w +
    ' ' +
    -7 * w +
    ' l' +
    8 * w +
    ' ' +
    3 * w +
    'z" fill="#fff"/>'
  );
}
function pine(x: number, y: number, h?: number, c?: string) {
  h = h || 26;
  return (
    '<path d="M' +
    x +
    ' ' +
    y +
    ' l' +
    h * 0.38 +
    ' ' +
    -h +
    ' l' +
    h * 0.38 +
    ' ' +
    h +
    'z" fill="' +
    (c || '#16483B') +
    '"/>'
  );
}
function van(x: number, y: number, s?: number) {
  s = s || 1;
  return (
    '<g transform="translate(' +
    x +
    ',' +
    y +
    ') scale(' +
    s +
    ')"><rect x="0" y="0" width="64" height="26" rx="7" fill="#C8372D"/><path d="M44 3 h12 a6 6 0 0 1 6 6 v6 h-18z" fill="#DCEBE7"/><rect x="6" y="4" width="12" height="9" rx="2" fill="#DCEBE7"/><rect x="22" y="4" width="16" height="9" rx="2" fill="#DCEBE7"/><rect x="0" y="17" width="64" height="3" fill="#A82C24"/><text x="10" y="24" font-family="Fraunces,serif" font-size="6" font-weight="700" fill="#FAF6EF">MF TOUR</text><circle cx="14" cy="26" r="6" fill="#0E2F27"/><circle cx="14" cy="26" r="2.4" fill="#C9BDA8"/><circle cx="50" cy="26" r="6" fill="#0E2F27"/><circle cx="50" cy="26" r="2.4" fill="#C9BDA8"/></g>'
  );
}
const SCENES: Record<string, () => string> = {
  nieve: () =>
    grad('gn', '#CDE0E6', '#F4EFE6') +
    '<circle cx="318" cy="62" r="24" fill="#E2643B" opacity=".9"/>' +
    '<path d="M0 170 L60 110 L95 140 L150 70 L205 135 L250 95 L300 150 L350 90 L400 140 V260 H0Z" fill="#A9C2B6"/>' +
    cap(150, 70) +
    cap(350, 90) +
    cap(60, 110, 0.8) +
    '<path d="M0 205 L70 145 L120 182 L190 122 L260 188 L320 152 L400 196 V260 H0Z" fill="#6F9682"/>' +
    cap(190, 122) +
    cap(320, 152, 0.8) +
    '<path d="M0 228 C 80 204 160 208 230 216 C 300 224 350 206 400 210 V260 H0Z" fill="#FFFFFF"/><path d="M0 246 C 90 230 200 238 400 233 V260 H0Z" fill="#E6EFEB"/>' +
    '<path d="M30 236 L380 112" stroke="#16483B" stroke-width="1.4"/>' +
    [
      [100, 211],
      [175, 184],
      [250, 158],
      [325, 131],
    ]
      .map(
        (p) =>
          '<path d="M' +
          p[0] +
          ' ' +
          p[1] +
          ' v9" stroke="#16483B" stroke-width="1.2"/><rect x="' +
          (p[0] - 6) +
          '" y="' +
          (p[1] + 9) +
          '" width="12" height="7" rx="2" fill="#C8372D"/>',
      )
      .join('') +
    pine(14, 246, 30) +
    pine(40, 250, 22) +
    pine(350, 246, 28) +
    pine(374, 252, 20),
  vinas: () =>
    grad('gv', '#F6D6BD', '#FAF1E4') +
    '<circle cx="300" cy="80" r="30" fill="#C8372D" opacity=".85"/>' +
    '<path d="M0 150 L60 110 L110 135 L170 90 L230 130 L290 100 L350 135 L400 115 V260 H0Z" fill="#C3D2C6"/>' +
    cap(170, 90, 0.8) +
    cap(290, 100, 0.7) +
    '<path d="M0 176 C 90 150 180 160 260 170 C 320 178 360 165 400 160 V260 H0Z" fill="#A3B57E"/>' +
    '<path d="M0 205 C 100 185 220 190 400 200 V260 H0Z" fill="#7C9A5C"/>' +
    [0, 1, 2, 3, 4, 5]
      .map(
        (i) =>
          '<path d="M-10 ' +
          (214 + i * 8) +
          ' C 120 ' +
          (200 + i * 8) +
          ' 260 ' +
          (206 + i * 8) +
          ' 410 ' +
          (212 + i * 8) +
          '" stroke="#36592F" stroke-width="2.6" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>',
      )
      .join('') +
    '<rect x="250" y="152" width="36" height="20" fill="#FAF6EF"/><path d="M246 154 L268 139 L290 154Z" fill="#C8372D"/><rect x="263" y="160" width="8" height="12" fill="#7C5A3A"/>' +
    '<ellipse cx="236" cy="156" rx="5" ry="18" fill="#2E5A3A"/><ellipse cx="300" cy="158" rx="5" ry="16" fill="#2E5A3A"/><ellipse cx="312" cy="160" rx="4" ry="13" fill="#2E5A3A"/>',
  costa: () =>
    grad('gc', '#D3E7E5', '#FAF6EF') +
    '<circle cx="330" cy="68" r="26" fill="#E2643B"/>' +
    '<rect y="150" width="400" height="110" fill="#3F7F7A"/><rect y="150" width="400" height="5" fill="#77AFA8"/>' +
    [170, 190, 212, 236]
      .map(
        (y, i) =>
          '<path d="M' +
          (210 + i * 10) +
          ' ' +
          y +
          ' q12 -5 24 0 t24 0" stroke="#FAF6EF" stroke-width="1.5" fill="none" opacity=".5"/>',
      )
      .join('') +
    '<path d="M0 108 C 60 100 120 122 168 158 C 190 176 198 204 202 260 H0Z" fill="#6F9682"/>' +
    (
      [
        [16, 118, '#C8372D'],
        [36, 114, '#E9B949'],
        [58, 116, '#FAF6EF'],
        [80, 122, '#3F7F7A'],
        [100, 130, '#E2643B'],
        [122, 140, '#FAF6EF'],
        [20, 140, '#FAF6EF'],
        [42, 138, '#5E8A74'],
        [64, 140, '#C8372D'],
        [86, 146, '#E9B949'],
        [108, 156, '#FAF6EF'],
        [136, 162, '#C8372D'],
        [28, 162, '#E9B949'],
        [52, 162, '#FAF6EF'],
        [76, 168, '#E2643B'],
        [100, 176, '#3F7F7A'],
        [124, 184, '#FAF6EF'],
        [150, 190, '#E9B949'],
        [40, 186, '#C8372D'],
        [66, 190, '#FAF6EF'],
        [92, 198, '#E9B949'],
        [118, 206, '#C8372D'],
      ] as [number, number, string][]
    )
      .map(
        (h) =>
          '<rect x="' +
          h[0] +
          '" y="' +
          h[1] +
          '" width="16" height="13" fill="' +
          h[2] +
          '"/><path d="M' +
          (h[0] - 1) +
          ' ' +
          h[1] +
          ' l9 -6 l9 6z" fill="#7A3A2E" opacity=".75"/>',
      )
      .join('') +
    '<path d="M262 200 h44 l-7 9 h-30z" fill="#FAF6EF"/><path d="M284 199 v-30 l16 26z" fill="#C8372D"/>' +
    '<path d="M230 70 q5 -5 10 0 q5 -5 10 0" stroke="#16483B" stroke-width="1.6" fill="none"/><path d="M262 92 q4 -4 8 0 q4 -4 8 0" stroke="#16483B" stroke-width="1.4" fill="none"/>',
  cajon: () =>
    grad('gj', '#D1E3E0', '#F4EFE6') +
    '<path d="M0 160 L70 80 L120 120 L190 48 L250 115 L320 68 L400 130 V260 H0Z" fill="#9FB9AD"/>' +
    cap(190, 48) +
    cap(320, 68) +
    cap(70, 80, 0.8) +
    '<path d="M0 200 L90 122 L150 170 L230 108 L300 176 L360 140 L400 165 V260 H0Z" fill="#5E8A74"/>' +
    cap(230, 108, 0.8) +
    '<path d="M70 216 C 130 194 280 194 330 214 C 290 236 130 238 70 216Z" fill="#4FAEA8"/><path d="M120 210 C 170 202 230 202 270 209" stroke="#BFE5E1" stroke-width="2" fill="none"/>' +
    '<path d="M0 232 C 120 222 280 240 400 228 V260 H0Z" fill="#2E6650"/>' +
    '<ellipse cx="60" cy="236" rx="14" ry="6" fill="#8C9A92"/><ellipse cx="340" cy="234" rx="12" ry="5" fill="#8C9A92"/>' +
    pine(20, 246, 30) +
    pine(44, 250, 22) +
    pine(360, 244, 30) +
    pine(384, 250, 22),
  city: () =>
    grad('gy', '#F3E0C8', '#FAF6EF') +
    '<circle cx="70" cy="58" r="18" fill="#C8372D" opacity=".85"/>' +
    '<path d="M0 140 L80 88 L140 118 L210 68 L270 112 L330 82 L400 118 V260 H0Z" fill="#BDD0C5"/>' +
    cap(210, 68) +
    cap(330, 82, 0.8) +
    cap(80, 88, 0.8) +
    [
      [128, 40, 66],
      [172, 30, 92],
      [206, 26, 58],
      [236, 22, 104],
      [300, 24, 72],
      [328, 30, 86],
      [362, 24, 60],
      [384, 30, 78],
    ]
      .map(
        (b) =>
          '<rect x="' +
          b[0] +
          '" y="' +
          (230 - b[2]) +
          '" width="' +
          b[1] +
          '" height="' +
          b[2] +
          '" fill="#2E6650"/>' +
          Array.from(
            { length: Math.floor(b[2] / 14) },
            (_, i) =>
              '<rect x="' +
              (b[0] + 5) +
              '" y="' +
              (236 - b[2] + i * 14) +
              '" width="' +
              (b[1] - 10) +
              '" height="3" fill="#6F9682"/>',
          ).join(''),
      )
      .join('') +
    '<path d="M262 230 L266 88 L273 78 L280 88 L284 230Z" fill="#16483B"/>' +
    '<path d="M-10 260 L-10 168 C 30 140 80 142 118 176 C 138 194 148 230 150 260Z" fill="#5E8A74"/>' +
    '<rect y="228" width="400" height="32" fill="#16483B"/>' +
    [170, 200, 330, 360].map((x) => '<circle cx="' + x + '" cy="226" r="9" fill="#2E6650"/>').join(''),
  aeropuerto: () =>
    grad('ga', '#D9E7E3', '#FAF6EF') +
    '<path d="M0 172 L80 132 L150 156 L230 116 L300 152 L400 126 V260 H0Z" fill="#C7D6CC"/>' +
    cap(230, 116, 0.7) +
    cap(80, 132, 0.6) +
    '<path d="M150 92 L390 52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>' +
    '<g transform="translate(250,58) rotate(-9) scale(1.6)"><path d="M0 0 l26 -4 l10 -12 l6 0 l-5 14 l18 -2 l6 -6 l4 0 l-3 9 l3 9 l-4 0 l-6 -6 l-18 -2 l5 14 l-6 0 l-10 -12 l-26 -4z" fill="#16483B"/></g>' +
    '<rect x="68" y="134" width="12" height="76" fill="#2E6650"/><rect x="56" y="120" width="36" height="16" rx="3" fill="#16483B"/><rect x="60" y="124" width="28" height="5" fill="#9FD0C6"/>' +
    '<rect y="205" width="400" height="55" fill="#A9C2B6"/><rect y="222" width="400" height="24" fill="#4A5D58"/>' +
    [20, 80, 140, 200, 260, 320, 380]
      .map((x) => '<rect x="' + x + '" y="232" width="26" height="3" fill="#FAF6EF"/>')
      .join('') +
    van(268, 202, 0.9),
  evento: () =>
    grad('ge', '#F6E1D3', '#FAF6EF') +
    '<path d="M0 36 Q100 76 200 42 Q300 76 400 36" stroke="#16483B" stroke-width="1.4" fill="none"/>' +
    [
      [30, 50],
      [70, 62],
      [110, 64],
      [150, 56],
      [190, 44],
      [240, 54],
      [280, 64],
      [320, 62],
      [360, 50],
    ]
      .map(
        (p, i) =>
          '<circle cx="' +
          p[0] +
          '" cy="' +
          (p[1] + 5) +
          '" r="5" fill="' +
          (i % 2 ? '#E2643B' : '#F3B4A3') +
          '"/>',
      )
      .join('') +
    '<rect x="140" y="112" width="120" height="108" fill="#FAF6EF" stroke="#E6DCCB" stroke-width="2"/><path d="M132 114 L200 72 L268 114Z" fill="#2E6650"/><rect x="186" y="54" width="28" height="30" fill="#FAF6EF" stroke="#E6DCCB" stroke-width="2"/><path d="M182 56 L200 38 L218 56Z" fill="#2E6650"/>' +
    '<path d="M184 220 v-34 a16 16 0 0 1 32 0 v34z" fill="#C8372D"/><circle cx="200" cy="140" r="10" fill="none" stroke="#E6DCCB" stroke-width="3"/>' +
    '<rect y="218" width="400" height="42" fill="#A3B57E"/>' +
    van(282, 208, 0.9) +
    '<ellipse cx="96" cy="206" rx="22" ry="26" fill="#5E8A74"/><ellipse cx="62" cy="212" rx="16" ry="20" fill="#2E6650"/>',
  empresa: () =>
    grad('gm', '#DFE9E5', '#FAF6EF') +
    [
      [30, 60, 150],
      [100, 70, 120],
      [180, 54, 172],
      [244, 74, 132],
      [328, 56, 160],
    ]
      .map(
        (b) =>
          '<rect x="' +
          b[0] +
          '" y="' +
          (222 - b[2]) +
          '" width="' +
          b[1] +
          '" height="' +
          b[2] +
          '" fill="' +
          (b[0] % 2 ? '#2E6650' : '#16483B') +
          '"/>' +
          Array.from(
            { length: Math.floor(b[2] / 16) },
            (_, i) =>
              '<rect x="' +
              (b[0] + 6) +
              '" y="' +
              (230 - b[2] + i * 16) +
              '" width="' +
              (b[1] - 12) +
              '" height="6" fill="#9FC2B6" opacity=".55"/>',
          ).join(''),
      )
      .join('') +
    '<rect y="220" width="400" height="40" fill="#4A5D58"/>' +
    [10, 90, 170, 250, 330]
      .map((x) => '<rect x="' + x + '" y="238" width="40" height="3" fill="#FAF6EF"/>')
      .join('') +
    van(60, 210, 0.9),
  horas: () =>
    grad('gh', '#F3E3CF', '#FAF6EF') +
    '<path d="M0 180 C 100 150 200 170 400 150 V260 H0Z" fill="#A3B57E"/>' +
    '<path d="M-10 262 C 80 230 120 200 210 200 C 300 200 330 176 410 168" stroke="#4A5D58" stroke-width="22" fill="none"/><path d="M-10 262 C 80 230 120 200 210 200 C 300 200 330 176 410 168" stroke="#FAF6EF" stroke-width="2" fill="none" stroke-dasharray="8 10"/>' +
    '<circle cx="118" cy="92" r="50" fill="#FAF6EF" stroke="#16483B" stroke-width="6"/>' +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      .map((i) => {
        const a = (i * Math.PI) / 6;
        return (
          '<line x1="' +
          (118 + Math.sin(a) * 38) +
          '" y1="' +
          (92 - Math.cos(a) * 38) +
          '" x2="' +
          (118 + Math.sin(a) * 44) +
          '" y2="' +
          (92 - Math.cos(a) * 44) +
          '" stroke="#16483B" stroke-width="2"/>'
        );
      })
      .join('') +
    '<path d="M118 92 V62 M118 92 L140 104" stroke="#C8372D" stroke-width="5" stroke-linecap="round"/>' +
    [
      [240, 186],
      [330, 160],
    ]
      .map(
        (p) =>
          '<path d="M' +
          p[0] +
          ' ' +
          p[1] +
          ' c-8 -10 -12 -15 -12 -21 a12 12 0 0 1 24 0 c0 6 -4 11 -12 21z" fill="#C8372D"/><circle cx="' +
          p[0] +
          '" cy="' +
          (p[1] - 21) +
          '" r="4" fill="#FAF6EF"/>',
      )
      .join(''),
  mirador: () =>
    grad('gr', '#E7BFA2', '#F6E7D8') +
    '<circle cx="200" cy="150" r="48" fill="#C8372D"/>' +
    '<path d="M0 150 L70 104 L130 136 L200 86 L270 132 L330 100 L400 140 V260 H0Z" fill="#9DB8A8"/>' +
    cap(200, 86) +
    cap(330, 100, 0.8) +
    cap(70, 104, 0.8) +
    '<path d="M0 196 C 100 184 300 186 400 194 V260 H0Z" fill="#5E8A74"/>' +
    Array.from(
      { length: 40 },
      (_, i) =>
        '<circle cx="' +
        (10 + ((i * 97) % 390)) +
        '" cy="' +
        (200 + ((i * 37) % 26)) +
        '" r="1.6" fill="#F6E7D8"/>',
    ).join('') +
    '<path d="M0 228 C 140 220 260 222 400 230 V260 H0Z" fill="#16483B"/>' +
    '<path d="M150 228 v-22 M190 226 v-22 M230 226 v-22 M270 228 v-22 M140 210 H290" stroke="#0E2F27" stroke-width="3"/>' +
    van(300, 208, 0.85) +
    pine(30, 236, 34, '#0E2F27') +
    pine(58, 240, 24, '#0E2F27'),
  van: () =>
    grad('gw', '#DCE8E4', '#FAF6EF') +
    '<path d="M0 150 L70 110 L140 132 L210 92 L290 128 L400 104 V260 H0Z" fill="#C7D6CC"/>' +
    cap(210, 92, 0.8) +
    '<rect x="0" y="120" width="400" height="76" fill="#E9DFCF"/><rect x="0" y="120" width="400" height="10" fill="#16483B"/>' +
    [10, 70, 130, 190, 250, 310, 370]
      .map((x) => '<rect x="' + x + '" y="138" width="44" height="50" fill="#BFD6CF"/>')
      .join('') +
    '<rect x="150" y="104" width="100" height="18" rx="3" fill="#16483B"/><text x="200" y="117" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="10" font-weight="700" fill="#FAF6EF">LLEGADAS · SCL</text>' +
    '<rect y="196" width="400" height="64" fill="#B9AE9B"/><rect y="196" width="400" height="4" fill="#FAF6EF"/>' +
    van(110, 168, 2.8),
  interior: () =>
    grad('gi', '#E9DFCF', '#E9DFCF') +
    '<rect x="30" y="26" width="340" height="120" rx="22" fill="#16483B"/><rect x="42" y="38" width="316" height="96" rx="14" fill="#CFE0DA"/>' +
    '<path d="M42 120 L110 74 L160 100 L230 58 L300 102 L358 82 V134 H42Z" fill="#6F9682"/>' +
    cap(230, 58, 0.8) +
    '<rect x="30" y="150" width="340" height="110" fill="#D9CDB8"/>' +
    [60, 160, 260]
      .map(
        (x) =>
          '<rect x="' +
          x +
          '" y="160" width="80" height="80" rx="18" fill="#2E6650"/><rect x="' +
          (x + 10) +
          '" y="168" width="60" height="30" rx="10" fill="#3F7A62"/>',
      )
      .join(''),
  ridge: () =>
    '<rect width="400" height="260" fill="transparent"/><circle cx="300" cy="140" r="46" fill="#C2382B"/>' +
    '<path d="M0 170 L60 120 L110 150 L170 96 L230 150 L290 110 L350 150 L400 120 V260 H0Z" fill="#245F4B"/>' +
    cap(170, 96, 0.8) +
    cap(290, 110, 0.7) +
    '<path d="M0 210 L80 160 L140 196 L220 146 L300 200 L360 172 L400 190 V260 H0Z" fill="#1E5644"/>' +
    '<path d="M0 236 C 120 222 280 240 400 226 V260 H0Z" fill="#123C31"/>',
};
export function scene(key: string): string {
  return (
    '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    (SCENES[key] ? SCENES[key]() : '') +
    '</svg>'
  );
}

/* =========================================================
   MAPA DE RUTAS
   ========================================================= */
export const PTS: Record<string, [number, number]> = {
  'Aeropuerto SCL': [430, 232],
  'Santiago Centro': [500, 250],
  Providencia: [522, 240],
  'Las Condes': [552, 232],
  Vitacura: [540, 222],
  'Lo Barnechea': [575, 212],
  Ñuñoa: [527, 262],
  'La Reina': [560, 255],
  'Viña del Mar': [140, 122],
  Valparaíso: [122, 150],
  'Valle Nevado': [688, 172],
  Farellones: [634, 188],
  Casablanca: [258, 190],
  'San José de Maipo': [606, 322],
  'Embalse El Yeso': [712, 318],
  Pirque: [528, 330],
};
function andes() {
  let s = '';
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 7; c++) {
      const x = 612 + c * 32 + (r % 2) * 16 - r * 1.5,
        y = 30 + r * 34;
      if (x > 790) continue;
      s +=
        '<path d="M' +
        x +
        ' ' +
        y +
        ' l16 -26 l16 26z" fill="' +
        ((r + c) % 3 ? '#CCDACF' : '#BCCEC2') +
        '"/><path d="M' +
        (x + 16) +
        ' ' +
        (y - 26) +
        ' l-5 8 l5 -2 l5 2z" fill="#fff"/>';
    }
  }
  return s;
}
const MAP_BASE =
  '<rect width="800" height="460" fill="#F1EADC"/>' +
  '<path d="M0 0 H150 C 120 60 100 100 112 150 C 120 190 90 240 100 300 C 108 360 80 410 90 460 H0Z" fill="#D3E5E1"/>' +
  [60, 140, 220, 300, 380]
    .map((y) => '<path d="M14 ' + y + ' q10 -5 20 0 t20 0" stroke="#AECFC8" stroke-width="1.5" fill="none"/>')
    .join('') +
  '<text x="44" y="330" transform="rotate(-90 44 330)" font-family="Fraunces,serif" font-style="italic" font-size="15" fill="#5E8E86">Océano Pacífico</text>' +
  andes() +
  '<text x="706" y="452" text-anchor="middle" font-family="Fraunces,serif" font-style="italic" font-size="14" fill="#5E8A74">Cordillera de los Andes</text>' +
  '<path d="M640 200 C 590 215 560 235 520 248 C 470 262 420 250 360 265 C 300 280 220 300 150 300" stroke="#A9CFC9" stroke-width="3" fill="none"/>' +
  '<path d="M700 340 C 640 345 600 340 560 350 C 480 370 380 360 300 380 C 220 400 160 410 100 420" stroke="#A9CFC9" stroke-width="3" fill="none"/>' +
  '<ellipse cx="528" cy="248" rx="70" ry="44" fill="#E7D8C0"/>' +
  '<g stroke="#CDBFA8" stroke-width="3" fill="none" stroke-linecap="round">' +
  '<path d="M500 250 C 430 240 340 205 258 190 C 200 180 160 160 122 150"/><path d="M200 175 C 175 150 155 130 140 122"/><path d="M500 250 C 470 240 450 236 430 232"/>' +
  '<path d="M552 232 C 590 225 605 205 634 188 C 660 178 675 175 688 172"/><path d="M527 262 C 560 300 585 315 606 322 C 650 330 690 322 712 318"/><path d="M510 255 C 515 290 522 310 528 330"/></g>';
const MAP_LABELS: [string, string, number, number, number][] = [
  ['Santiago', 'Santiago Centro', 0, -14, 1],
  ['Aeropuerto SCL', 'Aeropuerto SCL', -10, 22, 0],
  ['Viña del Mar', 'Viña del Mar', 12, -6, 0],
  ['Valparaíso', 'Valparaíso', 12, 16, 0],
  ['Casablanca', 'Casablanca', 0, -14, 0],
  ['Farellones', 'Farellones', -30, -14, 0],
  ['Valle Nevado', 'Valle Nevado', -20, -14, 0],
  ['San José de Maipo', 'San José de Maipo', -50, 22, 0],
  ['El Yeso', 'Embalse El Yeso', -20, -14, 0],
  ['Pirque', 'Pirque', 10, 20, 0],
];
function mapLabels() {
  return MAP_LABELS.map((l) => {
    const p = PTS[l[1]];
    return (
      '<circle cx="' +
      p[0] +
      '" cy="' +
      p[1] +
      '" r="' +
      (l[4] ? 7 : 5) +
      '" fill="#16483B" stroke="#fff" stroke-width="2"/><text class="map-label' +
      (l[4] ? ' big' : '') +
      '" x="' +
      (p[0] + l[2]) +
      '" y="' +
      (p[1] + l[3]) +
      '" text-anchor="' +
      (l[2] < -15 ? 'start' : 'middle') +
      '" paint-order="stroke" stroke="#F1EADC" stroke-width="4">' +
      l[0] +
      '</text>'
    );
  }).join('');
}
function vanMarker(d: string, cls?: string) {
  return (
    '<g class="' +
    (cls || 'mover') +
    '" style="offset-path:path(\'' +
    d +
    '\')"><g transform="translate(-14,-9)"><rect width="28" height="13" rx="4" fill="#C8372D" stroke="#fff" stroke-width="1.5"/><circle cx="7" cy="13" r="3" fill="#0E2F27"/><circle cx="21" cy="13" r="3" fill="#0E2F27"/></g></g>'
  );
}
export function mapSVG(d: string | null | undefined, vb?: string | null, opts?: MapOpts) {
  const o: MapOpts = opts || {};
  const a = o.from,
    b = o.to;
  return (
    '<svg viewBox="' +
    (vb || '0 0 800 460') +
    '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' +
    esc(o.label || 'Mapa de la ruta') +
    '">' +
    MAP_BASE +
    mapLabels() +
    (d
      ? '<path d="' +
        d +
        '" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/><path class="map-route draw" pathLength="100" d="' +
        d +
        '"/>'
      : '') +
    (a
      ? '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="9" fill="#fff" stroke="#16483B" stroke-width="4"/>'
      : '') +
    (b
      ? '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="10" fill="#C8372D" stroke="#fff" stroke-width="3"/>'
      : '') +
    (d ? vanMarker(d) : '') +
    '</svg>'
  );
}
export function miniMap(fromName: string, toName: string) {
  const a = PTS[fromName] || PTS['Santiago Centro'],
    b = PTS[toName] || PTS['Providencia'];
  const mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * len * 0.18,
    cy = my + (dx / len) * len * 0.18 - 6;
  const d = 'M' + a[0] + ' ' + a[1] + ' Q ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + b[0] + ' ' + b[1];
  let x0 = Math.min(a[0], b[0], cx) - 60;
  let y0 = Math.min(a[1], b[1], cy) - 40;
  const x1 = Math.max(a[0], b[0], cx) + 60,
    y1 = Math.max(a[1], b[1], cy) + 40;
  let w = x1 - x0,
    h = y1 - y0;
  const ratio = 2.3;
  if (w / h < ratio) {
    const nw = h * ratio;
    x0 -= (nw - w) / 2;
    w = nw;
  } else {
    const nh = w / ratio;
    y0 -= (nh - h) / 2;
    h = nh;
  }
  return mapSVG(d, x0.toFixed(0) + ' ' + y0.toFixed(0) + ' ' + w.toFixed(0) + ' ' + h.toFixed(0), {
    from: a,
    to: b,
    label: 'Ruta de ' + fromName + ' a ' + toName,
  });
}
