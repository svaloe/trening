// Bevegelige tegninger av øvelsene. Hver figur er en funksjon av t (0 = start, 1 = slutt).
const Fig = (() => {
  const ln = (x1, y1, x2, y2, c, w) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${c}" stroke-width="${w}"/>`;
  const seg = (a, b, c, w) => ln(a[0], a[1], b[0], b[1], c, w);
  const rc = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
  const ci = (x, y, r, c) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${c}"/>`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // Finner albue eller kne når endepunktene er gitt. dir 1 = kne framover, -1 = albue bakover/ned.
  function ledd(a, b, l1, l2, dir) {
    const dx = b[0] - a[0], dy = b[1] - a[1], h0 = Math.hypot(dx, dy) || 1;
    const D = Math.min(h0, l1 + l2 - 0.3), ux = dx / h0, uy = dy / h0;
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return [a[0] + ux * x + dir * uy * h, a[1] + uy * x - dir * ux * h];
  }

  function kropp(o) {
    const hi = o.hi || '', { s, p, w, a } = o;
    const a2 = o.a2 || [a[0] - 6, a[1] - 1], w2 = o.w2 || [w[0] - 4, w[1] - 2];
    const k = o.k || ledd(p, a, 46, 50, 1), k2 = o.k2 || ledd(p, a2, 46, 50, 1);
    const e = o.e || ledd(s, w, 32, 30, -1), e2 = o.e2 || (o.e && !o.w2 ? [e[0] - 4, e[1] - 2] : ledd(s, w2, 32, 30, -1));
    const f = o.fot || [15, 4], f2 = o.fot2 || f;
    const tl = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1;
    const h = o.h || [s[0] + (s[0] - p[0]) / tl * 27, s[1] + (s[1] - p[1]) / tl * 27];
    const bein = (k, a, f, far) => seg(k, a, (hi.includes('C') ? 'l hi' : 'l bukse') + far, 12) + seg(p, k, (hi.includes('T') ? 'l hi' : 'l bukse') + far, 18) + seg([a[0] - 2, a[1] + 1], [a[0] + f[0], a[1] + f[1]], 'l sko' + far, 9);
    const arm = (e, w, far) => seg(e, w, 'l hud' + far, 9) + seg(s, e, (hi.includes('U') ? 'l hi' : 'l hud') + far, 12) + ci(w[0], w[1], 5.5, 'fhud' + far);
    return bein(k2, a2, f2, ' far') + arm(e2, w2, ' far') + bein(k, a, f, '')
      + seg(s, h, 'l hud', 10) + seg([s[0], s[1] + 3], p, hi.includes('B') ? 'l hi' : 'l skjorte', 23)
      + ci(h[0] + (h[1] - s[1]) / 27 * 14 + (h[0] - s[0]) / 27 * 4, h[1] - (h[0] - s[0]) / 27 * 14 + (h[1] - s[1]) / 27 * 4, 7, 'har') + ci(h[0], h[1], 13, 'fhud') + `<path class="har" d="M${h[0] - 13} ${h[1] - 1}a13 13 0 0 1 24-7q-10 1-14 5t-4 8z"/>`
      + (o.mellom || '') + arm(e, w, '');
  }

  const gulv = ln(0, 214, 320, 214, 'l gulv', 3);
  const magasin = (x, t) => {
    let r = ln(x + 6, 24, x + 6, 212, 'l stal2', 3) + ln(x + 26, 24, x + 26, 212, 'l stal2', 3);
    for (let i = 0; i < 9; i++) r += rc(x, 124 + i * 9.4 - (i < 4 ? 16 * t : 0), 32, 8, 2, i < 4 ? 'plate2' : 'plate');
    return r;
  };
  const sete = t => magasin(14, t) + ln(8, 211, 176, 211, 'l stal', 7) + ln(74, 211, 80, 22, 'l stal', 8) + ln(20, 22, 138, 22, 'l stal', 8)
    + ln(80, 170, 132, 170, 'l stal', 6) + rc(84, 74, 13, 38, 6, 'pute') + rc(84, 115, 13, 40, 6, 'pute') + rc(92, 160, 56, 11, 5, 'pute');
  const hoyre = t => magasin(280, t) + ln(196, 211, 316, 211, 'l stal', 7) + ln(268, 211, 268, 22, 'l stal', 8);
  const matte = rc(28, 208, 264, 7, 3, 'matte');
  const sitt = { p: [112, 148], s: [109, 88], a: [160, 205] };
  const pil = (d, x, y, v) => `<g class="pil"><path d="${d}"/><path d="M-7-6L4 0L-7 6" transform="translate(${x} ${y}) rotate(${v})"/></g>`;

  const glo = (x, y, t) => `<circle cx="${x}" cy="${y}" r="${(9 + 9 * t).toFixed(1)}" fill="#ee5a3a" opacity="${(.35 + .6 * t).toFixed(2)}"/>`;
  const F = {
    bryst: t => { const w = mix([133, 100], [168, 94], t); return gulv + sete(t) + kropp({ ...sitt, w, hi: 'BU', mellom: ln(118, 24, w[0] + 10, w[1] - 34, 'l stal', 7) + ln(w[0] + 10, w[1] - 34, w[0] + 2, w[1] + 4, 'l stal', 7) + ci(118, 24, 5, 'aksel') + ln(w[0] + 1, w[1] - 8, w[0] + 1, w[1] + 9, 'l grep', 7) }) + pil('M196 96h34', 230, 96, 0); },
    nedtrekk: t => { const w = mix([138, 40], [130, 92], t); return gulv + sete(t) + ci(138, 26, 7, 'hjul') + ln(140, 28, w[0] + 3, w[1], 'l vaier', 2) + kropp({ ...sitt, w, hi: 'BU', mellom: ln(w[0] - 20, w[1] + 6, w[0] + 24, w[1] - 6, 'l grep', 6) }) + pil('M182 46v40', 182, 86, 90); },
    benvippe: t => { const v = (92 - 84 * t) * Math.PI / 180, k = [157, 157], a = [k[0] + 49 * Math.cos(v), k[1] + 49 * Math.sin(v)], r = [a[0] + 11 * Math.sin(v), a[1] - 11 * Math.cos(v)]; return gulv + sete(t) + ln(154, 170, a[0] - 5 * Math.sin(v), a[1] + 12 * Math.cos(v), 'l stal', 6) + kropp({ ...sitt, k, k2: [153, 156], a, a2: [a[0] - 5, a[1] - 2], w: [122, 160], hi: 'T', fot: [15 * Math.sin(v) + 3 * Math.cos(v), -15 * Math.cos(v) + 3 * Math.sin(v)] }) + ci(r[0], r[1], 8, 'pute') + ci(154, 172, 8, 'pute') + pil('M190 206q34-6 42-34', 232, 170, -76); },
    kneboy: t => { const p = mix([150, 107], [126, 158], t), s = mix([151, 48], [153, 105], t); return gulv + magasin(14, 1 - t) + ln(8, 211, 200, 211, 'l stal', 7) + ln(66, 211, 66, 40, 'l stal', 8) + rc(126, 206, 58, 6, 2, 'plate') + kropp({ p, s, a: [150, 199], w: [s[0] + 20, s[1] + 6], hi: 'T' }) + ln(66, 82, s[0] - 14, s[1] - 13, 'l stal', 7) + ln(s[0] - 14, s[1] - 13, s[0] + 19, s[1] + 6, 'l stal', 5) + ci(66, 82, 5, 'aksel') + rc(s[0] - 15, s[1] - 18, 26, 13, 6, 'pute') + pil('M212 84v54', 212, 138, 90); },
    roing: t => { const w = mix([178, 162], [124, 168], t), s = mix([122, 138], [100, 137], t); return gulv + rc(40, 208, 170, 6, 3, 'matte') + hoyre(t) + ln(206, 211, 206, 176, 'l stal', 7) + ci(222, 192, 7, 'hjul') + seg(w, [222, 186], 'l vaier', 2) + kropp({ p: [110, 195], s, a: [190, 194], w, fot: [2, -15], hi: 'BU', mellom: ln(w[0] - 4, w[1] - 11, w[0] + 4, w[1] + 11, 'l grep', 6) }) + pil('M180 122h-40', 140, 122, 180); },
    triceps: t => { const e = [144, 83], v = (-28 + 104 * t) * Math.PI / 180, w = [e[0] + 30 * Math.cos(v), e[1] + 30 * Math.sin(v)]; return gulv + hoyre(t) + ln(182, 22, 300, 22, 'l stal', 8) + ci(182, 28, 7, 'hjul') + seg([177, 30], w, 'l vaier', 2) + kropp({ p: [138, 111], s: [142, 52], a: [140, 205], a2: [128, 204], w, e, hi: 'U', mellom: ln(w[0] - 10, w[1] + 4, w[0] + 12, w[1] - 4, 'l grep', 6) }) + pil('M206 74v44', 206, 118, 90); },
    biceps: t => { const e = [144, 83], v = (78 - 140 * t) * Math.PI / 180, w = [e[0] + 30 * Math.cos(v), e[1] + 30 * Math.sin(v)]; return gulv + hoyre(t) + ci(222, 200, 7, 'hjul') + seg(w, [218, 195], 'l vaier', 2) + kropp({ p: [138, 111], s: [140, 52], a: [140, 205], a2: [128, 204], w, e, hi: 'U', mellom: ln(w[0] - 10, w[1] + 4, w[0] + 12, w[1] - 4, 'l grep', 6) }) + pil('M202 126q10-30-6-52', 195, 72, -118); },
    pecdec: t => {
      const x = 58 - 42 * t, c = 160, y = 92;
      const side = d => ln(c + d * 9, 148, c + d * 20, 164, 'l bukse', 18) + ln(c + d * 20, 164, c + d * 20, 200, 'l bukse', 12) + ln(c + d * 20, 206, c + d * 24, 209, 'l sko', 10)
        + `<path class="l stal" fill="none" stroke-width="7" d="M${c + d * 26} 22Q${c + d * (x + 26)} 24 ${c + d * (x + 13)} 58"/>` + rc(c + d * (x + 13) - 7, 54, 14, 44, 7, 'pute')
        + ln(c + d * 17, 80, c + d * x, y, 'l hi', 12) + ln(c + d * x, y, c + d * (x - 1), 60, 'l hud', 9) + ci(c + d * (x - 1), 58, 5.5, 'fhud');
      return gulv + ln(160, 20, 160, 211, 'l stal', 9) + ln(110, 20, 210, 20, 'l stal', 8) + ln(110, 211, 210, 211, 'l stal', 7) + rc(134, 66, 52, 86, 14, 'pute') + rc(128, 150, 64, 13, 6, 'pute')
        + ln(160, 86, 160, 142, 'l hi', 38) + ln(160, 60, 160, 74, 'l hud', 11) + ci(160, 48, 14, 'fhud') + ci(160, 31, 7, 'har') + `<path class="har" d="M146 47a14 14 0 0 1 28 0q-7-7-14-7t-14 7z"/>` + side(-1) + side(1) + pil('M40 124h40', 80, 124, 0) + pil('M280 124h-40', 240, 124, 180);
    },
    kneloft: t => { const a = mix([132, 196], [168, 146], t); return gulv + ln(70, 211, 190, 211, 'l stal', 7) + ln(96, 211, 96, 30, 'l stal', 8) + rc(102, 38, 12, 56, 6, 'pute') + kropp({ p: [128, 106], s: [130, 47], a, a2: [a[0] - 5, a[1] - 2], w: [162, 74], e: [134, 79], hi: 'B', fot: [12, 8] }) + ln(96, 94, 170, 94, 'l stal', 5) + rc(116, 84, 46, 9, 4, 'pute') + ln(164, 92, 164, 66, 'l grep', 6) + pil('M206 176q10-26-4-50', 201, 124, -116); },
    hoftehev: t => { const p = mix([152, 198], [148, 172], t); return gulv + matte + kropp({ p, s: [92, 197], h: [66, 195], a: [198, 203], w: [148, 204], w2: [146, 203], e: [120, 203], e2: [118, 202], hi: 'T' }) + pil('M150 146v-32', 150, 114, -90); },
    planke: t => gulv + matte + kropp({ p: [136, 180 + 2 * t], s: [196, 172], h: [222, 164], a: [42, 198], e: [196, 203], w: [226, 204], fot: [4, 9], hi: 'B' }),
    sideplanke: t => { const p = [134, 184 - 12 * t]; return gulv + matte + kropp({ p, s: [190, 162], h: [216, 151], a: [42, 201], a2: [44, 197], e: [192, 194], w: [204, 204], e2: [166, 158], w2: [142, p[1] - 8], fot: [-2, 8], hi: 'B' }) + pil('M134 150v-28', 134, 122, -90); },
    utfall: t => { const p = mix([168, 110], [146, 160], t), s = [p[0] + 3, p[1] - 60]; return gulv + matte + kropp({ p, s, a: [172, 203], a2: mix([164, 203], [88, 197], t), w: [p[0] + 9, p[1] - 8], w2: [p[0] + 3, p[1] - 9], fot2: [13, 6], hi: 'T' }) + pil('M84 150h-34', 50, 150, 180); },
    stolkneboy: t => { const p = mix([150, 107], [118, 160], t), s = mix([151, 48], [146, 108], t); return gulv + rc(74, 172, 58, 9, 3, 'pute') + rc(72, 112, 8, 62, 3, 'pute') + ln(80, 180, 80, 212, 'l stal', 6) + ln(126, 180, 126, 212, 'l stal', 6) + kropp({ p, s, a: [152, 205], w: mix([172, 96], [200, 100], t), hi: 'T' }) + pil('M226 84v54', 226, 138, 90); },
    stegopp: t => { const p = mix([146, 114], [186, 99], t), s = [p[0] + mix([10, 0], [2, 0], t)[0], p[1] - 58]; return gulv + rc(158, 200, 84, 14, 3, 'kasse') + kropp({ p, s, a: [190, 192], a2: mix([134, 204], [182, 192], t), w: [s[0] + 26, s[1] + 46], w2: [s[0] - 6, s[1] + 56], hi: 'T' }) + pil('M250 150v-46', 250, 104, -90); },
    sidebein: t => { const v = (3 + 30 * t) * Math.PI / 180, p = [142, 196], l = x => [p[0] - x * Math.cos(v), p[1] - 4 - x * Math.sin(v)]; return gulv + matte + kropp({ p, s: [200, 194], h: [226, 187], a: l(95), k: l(46), a2: [47, 203], k2: [96, 201], w: [172, 206], e: [186, 206], w2: [238, 203], e2: [214, 206], fot: [-2, -9], fot2: [-3, 7], hi: 'T' }) + pil('M34 140v-34', 34, 106, -90); },
    fuglehund: t => gulv + matte + kropp({ p: [128, 154], s: [186, 152], h: [212, 144], a: mix([84, 203], [34, 146], t), k: mix([127, 199], [82, 150], t), a2: [82, 203], k2: [125, 199], w: [186, 206], e: [187, 180], w2: mix([184, 206], [246, 144], t), e2: mix([184, 179], [216, 148], t), fot: mix([-10, 6], [-4, 9], t), fot2: [-10, 6], hi: 'BT' }) + pil('M60 118h-34', 26, 118, 180) + pil('M238 116h34', 272, 116, 0),
    kneplanke: t => gulv + matte + kropp({ p: [130, 186 + 2 * t], s: [190, 172], h: [216, 163], a: [48, 188], k: [88, 202], a2: [46, 190], k2: [86, 202], e: [191, 203], w: [221, 204], fot: [-8, -8], hi: 'B' }),
    armloft: t => { const l = 15 * t; return gulv + matte + kropp({ p: [126, 197], s: [186, 196 - 3 * t], h: [213, 195 - 3 * t], a: [32, 201], a2: [30, 199], k: [79, 201], k2: [78, 199], e: [216, 205 - l], w: [246, 205 - 1.5 * l], e2: [213, 202 - l], w2: [242, 202 - 1.5 * l], fot: [-12, 4], hi: 'BU' }) + pil('M276 190v-34', 276, 156, -90); },
    vegg: t => {
      const side = d => { const e = mix([47, 92], [37, 54], t), w = mix([51, 62], [46, 26], t); return ln(160 + d * 9, 140, 160 + d * 13, 200, 'l bukse', 17) + ln(160 + d * 14, 206, 160 + d * 19, 209, 'l sko', 10) + ln(160 + d * 17, 80, 160 + d * e[0], e[1], 'l hi', 12) + ln(160 + d * e[0], e[1], 160 + d * w[0], w[1], 'l hud', 9) + ci(160 + d * w[0], w[1], 5.5, 'fhud'); };
      return rc(70, 8, 180, 206, 4, 'ass2') + gulv + ln(160, 86, 160, 124, 'l hi', 36) + ln(160, 60, 160, 74, 'l hud', 11) + ci(160, 31, 7, 'har') + ci(160, 48, 14, 'fhud') + `<path class="har" d="M146 47a14 14 0 0 1 28 0q-7-7-14-7t-14 7z"/>` + side(-1) + side(1) + pil('M270 96v-44', 270, 52, -90);
    },
    apner: t => { const x = 14 * t; return gulv + kropp({ p: [150 + x, 111], s: [153 + x, 52], a: [178, 205], a2: [128, 204], e: [140, 62], w: [140, 34], e2: [138, 60], w2: [138, 32], hi: 'U', mellom: ln(130, 8, 130, 212, 'l stal', 9) }) + pil('M206 80h34', 240, 80, 0); },
    knipligg: t => gulv + matte + kropp({ p: [152, 198], s: [92, 197], h: [66, 195], a: [198, 203], w: [148, 204], w2: [146, 203], e: [120, 203], e2: [118, 202] }) + glo(156, 197, t) + pil('M156 158h-34', 122, 158, 180),
    knipsitt: t => gulv + rc(88, 164, 62, 9, 3, 'pute') + rc(86, 100, 8, 66, 3, 'pute') + ln(94, 172, 94, 212, 'l stal', 6) + ln(144, 172, 144, 212, 'l stal', 6) + kropp({ p: [116, 152], s: [113, 92], a: [164, 205], w: [156, 142] }) + glo(118, 154, t) + pil('M214 170v-40', 214, 130, -90),
    armheving: t => { const v = (45 - 13 * t) * Math.PI / 180, A = [76, 201], d = [Math.cos(v), -Math.sin(v)], at = l => [A[0] + d[0] * l, A[1] + d[1] * l]; return gulv + rc(196, 152, 78, 10, 4, 'pute') + ln(208, 162, 208, 212, 'l stal', 6) + ln(262, 162, 262, 212, 'l stal', 6) + kropp({ a: A, a2: [70, 201], p: at(95), s: at(155), w: [210, 147], fot: [8, 8], hi: 'BU' }) + pil('M146 62l18 28', 164, 90, 58); },
    romaskin: t => { const p = mix([170, 172], [118, 172], t), s = mix([186, 114], [100, 115], t), w = mix([240, 138], [126, 144], Math.max(0, t * 1.15 - 0.15)); return gulv + ln(52, 190, 262, 186, 'l stal', 8) + ln(58, 190, 58, 211, 'l stal', 7) + ln(40, 211, 76, 211, 'l stal', 6) + ln(258, 188, 258, 211, 'l stal', 7) + ln(232, 211, 296, 211, 'l stal', 6) + `<path class="kasse" d="M238 190l8-46q14-20 34-8l14 54z"/>` + ci(268, 164, 13, 'hjul') + ln(262, 134, 254, 104, 'l stal', 5) + rc(238, 88, 28, 20, 4, 'skjerm') + seg(w, [250, 146], 'l vaier', 2) + rc(p[0] - 17, p[1] + 8, 32, 8, 4, 'pute') + kropp({ p, s, a: [212, 178], w, fot: [7, -13], hi: 'BT', mellom: ln(w[0] - 3, w[1] - 10, w[0] + 3, w[1] + 10, 'l grep', 6) }) + ln(210, 188, 226, 162, 'l plate-l', 5) + pil('M200 66h-56', 144, 66, 180); },
    gatur: (t, u = 0.1) => {
      const q = 2 * Math.PI * u, y = 201, c = Math.cos(q), n = Math.sin(q), b = Math.abs(c) * 2;
      return `<path class="ass2" d="M0 150Q60 84 130 128T250 104T320 132V214H0z"/><path class="ass1" d="M0 178Q80 140 170 168T320 158V214H0z"/>` + ln(0, 214, 320, 214, 'l gulv', 5)
        + kropp({ p: [160, 119 + b], s: [165, 60 + b], a: [160 + 32 * c, y - 14 * Math.max(0, -n)], a2: [160 - 32 * c, y - 14 * Math.max(0, n)], w: [170 - 24 * c, 108 + b], w2: [170 + 24 * c, 108 + b], hi: 'T' });
    }
  };
  const svg = (id, t = 0.55, cls = '') => `<svg viewBox="0 0 320 222" class="fig ${cls}" data-fig="${id}" role="img" aria-label="Tegning av øvelsen">${F[id](t, 0.06)}</svg>`;
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sist = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (now - sist < 33) return; sist = now;
    const c = (now / 2800) % 1; // ut 40 %, hold 10 %, tilbake 40 %, hold 10 %
    const r = c < .4 ? c / .4 : c < .5 ? 1 : c < .9 ? 1 - (c - .5) / .4 : 0, t = r * r * (3 - 2 * r);
    for (const s of document.querySelectorAll('svg.lev')) s.innerHTML = F[s.dataset.fig](t, (now / 1150) % 1);
  }
  if (!rolig) requestAnimationFrame(loop);
  return { svg, ids: Object.keys(F) };
})();
