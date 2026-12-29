// Treningsrommet: visning, øktmodus, logg og målinger.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const les = (k, std) => { try { return JSON.parse(localStorage.getItem('tr.' + k)) ?? std; } catch { return std; } };
  const skriv = (k, v) => { try { localStorage.setItem('tr.' + k, JSON.stringify(v)); } catch { } };

  // ---------- Datoer ----------
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dato = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const pluss = (s, n) => { const d = dato(s); d.setDate(d.getDate() + n); return iso(d); };
  const idag = () => iso(new Date());
  const mandag = s => pluss(s, -((dato(s).getDay() + 6) % 7));
  const dager = (a, b) => Math.round((dato(b) - dato(a)) / 864e5);
  const fin = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => dato(s).toLocaleDateString('nb-NO', o);
  const kortD = s => fin(s, { day: 'numeric', month: 'short' });
  const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const komma = n => String(n).replace('.', ',');
  const tall = v => { const n = parseFloat(String(v).replace(',', '.').replace(/\s/g, '')); return Number.isFinite(n) && n > 0 ? n : null; };

  // ---------- Lagring: bare på denne telefonen ----------
  const STD = { start: '2027-01-04', bytte: {}, lyd: true };
  let D = les('data', { log: {}, maal: {}, innst: {} }); D.bb ||= {}; // bb: antall bekkenbunnsøkter per dato
  const innst = () => ({ ...STD, ...(D.innst.plan || {}) });
  function lagre(kol, id, obj) {
    if (obj) D[kol][id] = obj; else delete D[kol][id];
    skriv('data', D);
  }
  const statusTekst = () => 'Alt du skriver inn, lagres bare i denne telefonen.';
  // ---------- Planen ----------
  let tab = 'hjem', visUke = null, økt = null, skjema = null, detalj = null, måling = {}, metrikk = 'vekt';
  const ukeNå = () => Math.floor(dager(innst().start, mandag(idag())) / 7) + 1;
  const ukeMan = w => pluss(innst().start, (w - 1) * 7);
  const pw = w => Math.min(24, Math.max(1, w));
  const logger = () => Object.entries(D.log).map(([id, l]) => ({ id, ...l })).sort((a, b) => a.dato < b.dato ? 1 : a.dato > b.dato ? -1 : (b.ts || 0) - (a.ts || 0));
  const gjort = (w, k) => logger().find(l => l.uke === w && l.key === k && l.dato >= ukeMan(w));
  const sisteKne = () => logger().find(l => l.kne)?.kne;
  const byttNå = () => { const b = { ...innst().bytte }; if (sisteKne() === 'Vondt') for (const x in SKAANE) b[x] = SKAANE[x]; return b; };
  const kneTips = x => KNE[x] ? `<p class="varsel"><b>Knærne:</b> ${KNE[x]}</p>` : '';
  const historikk = (ex, unntatt) => logger().filter(l => l.id !== unntatt && l.ov?.[ex]?.r?.length).map(l => ({ dato: l.dato, ...l.ov[ex] }));
  function forslag(ex, w) {
    const o = OV[ex]; if (!o.pl) return { pl: null };
    const h = historikk(ex), d = dose(ex, w); if (!h.length) return { pl: o.pl, tekst: 'Første gang. Start lett, og juster til du kunne tatt 3–4 til.' };
    const p = x => Math.max(...x.pl), sist = p(h[0]);
    if (LETT.includes(w)) return { pl: Math.max(1, sist - 1), tekst: 'Lett uke. Ta én plate mindre enn sist.' };
    const full = x => x.r.length >= Math.min(2, d.sett) && x.r.every(r => r >= d.hi);
    if (h[1] && p(h[1]) === sist && full(h[0]) && full(h[1]) && sist < 13 && !(BEIN.includes(ex) && ['Litt vondt', 'Vondt'].includes(sisteKne()))) return { pl: sist + 1, tekst: `Du klarte ${d.hi} i alle runder to ganger på rad. Prøv én plate mer.` };
    return { pl: sist, tekst: `Sist: ${sist} plater, ${h[0].r.join(', ')} repetisjoner.` };
  }
  const doseTekst = (ex, w) => { const d = dose(ex, w), r = d.lo === d.hi ? d.hi : `${d.lo}–${d.hi}`; return `${d.sett} runder × ${r}${OV[ex].tid ? ' sekunder' : ''}${OV[ex].side ? (OV[ex].tid ? ' per side' : ' per bein') : ''}`; };

  // ---------- Småting ----------
  const IK = { hjem: 'M4 11l8-7 8 7v9H4z', ovelser: 'M3 12h18M6 7v10M18 7v10', logg: 'M5 4h14v16H5zM9 9h6M9 14h6', maal: 'M4 19V5M4 19h16M8 15l4-5 3 2 5-6', plan: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4' };
  const svgI = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const hake = ja => `<span class="hake ${ja ? 'ja' : ''}">${ja ? svgI('M5 12l5 5 9-10') : ''}</span>`;
  const kn = (d, t, c = '') => `<button class="kn ${c}" data-do="${d}">${t}</button>`;
  let lydK = null;
  const vekkLyd = () => { try { lydK ??= new (window.AudioContext || window.webkitAudioContext)(); lydK.resume(); } catch { } };
  function pip(n = 1) {
    try { navigator.vibrate?.(n > 1 ? [200, 100, 200] : 200); } catch { }
    if (!innst().lyd || !lydK) return;
    for (let i = 0; i < n; i++) { const o = lydK.createOscillator(), g = lydK.createGain(), t = lydK.currentTime + i * .28; o.frequency.value = 880; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(lydK.destination); o.start(t); o.stop(t + .23); }
  }
  let våken = null;
  const holdVåken = async () => { try { våken = await navigator.wakeLock.request('screen'); } catch { } };
  const dialog = (tittel, tekst, knapper) => { $('dialog').innerHTML = `<div class="boks" role="dialog" aria-modal="true"><div><h2>${tittel}</h2><p>${tekst}</p>${knapper}</div></div>`; $('dialog').querySelector('button')?.focus(); };
  const lukk = () => { $('dialog').innerHTML = ''; };

  // ---------- Faner ----------
  function hjem() {
    const nå = ukeNå(), w = visUke ?? Math.max(1, nå), p = pw(w), ks = okter(p), igjen = ks.filter(k => !gjort(w, k)), nk = igjen[0];
    const før = nå < 1, framtid = w > Math.max(1, nå);
    const siste = Object.values(D.maal).map(m => m.dato).sort().pop(), trengerMål = !siste || dager(siste, idag()) >= 28;
    const F = FASER[fase(p)];
    return `<div class="topp"><h1>${w > 24 ? 'Etter planen' : 'Uke ' + w + ' av 24'}</h1><p>${F[2]}${LETT.includes(p) ? ', lett uke' : ''}. ${kortD(ukeMan(w))}–${kortD(pluss(ukeMan(w), 6))}</p>
      <div class="rad" style="margin-top:12px">${w > 1 ? `<button class="kn lys liten" data-do="uke:${w - 1}">Forrige uke</button>` : ''}${w < Math.max(24, nå) ? `<button class="kn lys liten" data-do="uke:${w + 1}">Neste uke</button>` : ''}</div></div>
    <div class="stabel">
    ${sisteKne() === 'Vondt' ? '<p class="varsel">Knærne var vonde sist. Derfor er de tyngste beinøvelsene byttet ut til du svarer at de er bedre.</p>' : ''}
    ${les('okt', null) ? `<div class="varsel stabel" style="margin:0"><h3>Du har en økt som ikke er ferdig</h3>${kn('fortsett', 'Fortsett økta')}</div>` : ''}
    ${før && w === 1 ? `<div class="varsel"><p>Planen starter ${fin(innst().start)}. Bruk gjerne dagene før til å se på øvelsene og ta startmålingene.</p><button class="lenke" data-do="startnaa">Start allerede denne uka</button></div>` : ''}
    ${nk ? `<section class="neste">${Fig.svg(FIGUR[nk], 0, 'lev')}<div class="stabel" style="margin:0"><div><h2>Neste: ${NAVN[nk]}</h2><p class="dus">${innhold(nk, p)} Omtrent ${varighet(nk, p)} minutter.</p></div>
      ${før || framtid ? kn(`se:${nk}:${w}`, 'Se hva økta inneholder') : kn(`start:${nk}:${w}`, 'Start økta')}</div></section>` : `<section class="neste">${Fig.svg('gatur', 0, 'lev')}<div><h2>Alle tre øktene er gjort</h2><p>Bra jobba. Nå trenger kroppen hvile, og det er da den blir sterkere.</p></div></section>`}
    <section><h2>Øktene denne uka</h2>${ks.map(k => { const g = gjort(w, k); return `<button class="okt" data-do="${g ? 'logg:' + g.id : `se:${k}:${w}`}">${Fig.svg(FIGUR[k])}<span><b>${NAVN[k]}</b><span class="dus">${g ? 'Gjort ' + fin(g.dato) : 'Ca. ' + varighet(k, p) + ' min'}</span></span>${hake(g)}</button>`; }).join('')}</section>
    ${framtid ? '' : bekken(p)}${ekstra(w, p)}
    ${trengerMål ? `<div class="varsel stabel" style="margin:0"><h3>${siste ? 'Tid for månedens måling' : 'Ta startmålingene'}</h3><p>${siste ? 'Forrige var ' + fin(siste, { day: 'numeric', month: 'long' }) + '.' : 'Da ser du framgangen måned for måned.'}</p>${kn('tab:maal', 'Gå til målinger', 'lys')}</div>` : ''}
    <p class="dus" id="status">${statusTekst()}</p></div>`;
  }
  const bekken = p => {
    const n = D.bb[idag()] || 0, m = mandag(idag()), uke = [0, 1, 2, 3, 4, 5, 6].map(i => pluss(m, i)), dg = uke.filter(d => D.bb[d]).length;
    return `<section class="neste">${Fig.svg(KNIP[fase(p)], 0, 'lev')}<div class="stabel" style="margin:0"><div><h2>Bekkenbunn: ${n} av 2 i dag</h2><p class="dus">${n > 1 ? 'Ferdig for i dag. Musklene trenger hvile også.' : 'Omtrent fire minutter, gjerne morgen og kveld. Pip og vibrasjon sier når du skal knipe og slippe.'}</p></div>
      <div class="prikker" style="grid-template-columns:repeat(7,24px);gap:8px" role="img" aria-label="${dg} av 7 dager denne uka">${uke.map(d => `<i class="${D.bb[d] ? 'ja' : ''} ${d === idag() ? 'na' : ''}"></i>`).join('')}</div>
      ${n > 1 ? '' : kn(`start:P:${p}`, 'Start bekkenbunn')}<button class="lenke" data-do="ov:${KNIP[fase(p)]}">Slik gjør du det</button></div></section>`;
  };
  const kondUke = w => logger().filter(l => l.uke === w && l.dato >= ukeMan(w)).reduce((a, l) => a + ('RGK'.includes(l.key) ? Number(l.min) || 0 : Math.min(kondMin(l.key, pw(w)), Number(l.min) || 0)), 0);
  const ekstra = (w, p) => {
    const g = gjort(w, 'K'), sum = kondUke(w), mål = kondPlan(p);
    return `<section><h2>Kondisjon: ${sum} av ${mål} minutter</h2><div class="frem" style="margin:10px 0 6px"><i style="width:${Math.min(100, sum / mål * 100)}%"></i></div>${p > 3 ? `<button class="okt" data-do="${g ? 'logg:' + g.id : `se:K:${w}`}">${Fig.svg(innst().bytte.K || 'romaskin')}<span><b>${NAVN.K}</b><span class="dus">${g ? 'Gjort ' + fin(g.dato) : `Ca. ${varighet('K', p)} min på en ledig dag`}</span></span>${hake(g)}</button>` : '<p class="dus">Fra uke 4 kommer en fjerde, rolig kondisjonsøkt.</p>'}</section>`;
  };
  const innhold = (k, p) => k === 'K' ? 'Jevn kondisjon for hjerte og blodårer. Du skal puste tydelig, men kunne snakke i korte setninger.' : k === 'G' ? gaTekst(p) : k === 'R' ? 'Romaskin med rolige pauser mellom dragene.' : k === 'S' ? 'Hele kroppen, med rolig start for knærne og egne runder for armer og legger.' : k === 'A' ? 'Bein, bryst og rygg, tunge armer og legger, og jevn roing til slutt.' : 'Rygg, bryst og hofter, tunge armer og legger, og intervaller på romaskina til slutt.';

  function seØkt() {
    const { k, w } = detalj, p = pw(w), st = lagSteg(k, p, false, byttNå()), ex = [...new Set(st.map(s => s.ex))].filter(x => 'RGK'.includes(k) || x !== 'romaskin');
    const kan = w <= Math.max(1, ukeNå()), siste = st[st.length - 1];
    const deler = s => { const h = s.del.filter(d => d.hardt); return `${h.length > 1 ? h.length + ' × ' : ''}${h[0].sek / 60} minutter ${s.ex === 'gatur' ? 'raskt' : k === 'B' ? 'raskt' : 'jevnt'}`; };
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${NAVN[k]}</h1><p>Uke ${w}. Omtrent ${varighet(k, p)} minutter.</p></div><div class="stabel">
      <p>${innhold(k, p)}</p>
      ${kan ? kn(`start:${k}:${w}`, 'Start økta') + (k === 'A' || k === 'B' ? kn(`kort:${k}:${w}`, `Kort versjon, ca. ${varighet(k, p, true)} minutter`, 'lys') : '') + kn(`manuell:${k}:${w}`, 'Jeg har alt gjort den', 'lys') + (k === 'K' ? `<button class="lenke" data-do="byttk">${innst().bytte.K ? 'Bruk romaskina i stedet' : 'Gå tur i stedet'}</button>` : '') : '<p class="varsel">Denne økta kommer senere i planen.</p>'}
      <section><h2>Dette skal du gjøre</h2>${st[0].opp ? `<div class="linje"><b>Oppvarming</b><br>5 minutter rolig på romaskina</div>` : ''}
      ${ex.map(x => `<button class="okt" data-do="ov:${x}">${Fig.svg(x)}<span><b>${OV[x].n}</b><span class="dus">${OV[x].kond ? deler(siste) : doseTekst(x, p)}</span></span><span></span></button>`).join('')}
      ${k === 'A' || k === 'B' ? `<div class="linje"><b>Avslutning på romaskina</b><br>${deler(siste)}</div>` : ''}</section></div>`;
  }

  function ovelser() {
    const g = [['Multigymmet', x => /^Multigym/.test(OV[x].sted)], ['Matte og benk', x => /^(Matte|Stødig)/.test(OV[x].sted)], ['Kondisjon', x => OV[x].kond], ['Bekkenbunn', x => OV[x].bb]];
    return `<div class="topp"><h1>Øvelser</h1><p>Trykk på en øvelse for å se bevegelsen. Oransje viser hvor det skal ta mest.</p></div><div class="stabel">${g.map(([t, f]) => `<section><h2>${t}</h2>${Object.keys(OV).filter(f).map(x => `<button class="okt" data-do="ov:${x}">${Fig.svg(x)}<span><b>${OV[x].n}</b><span class="dus">${OV[x].m}</span></span><span></span></button>`).join('')}</section>`).join('')}</div>`;
  }
  const beskriv = x => `<ol>${OV[x].g.map(s => `<li>${s}</li>`).join('')}</ol><h3>Pass på</h3><ul>${OV[x].f.map(s => `<li>${s}</li>`).join('')}</ul>${OV[x].kond || OV[x].tid ? '' : '<p>Pust ut når du løfter eller presser, og inn på vei tilbake.</p>'}`;
  function ovelse() {
    const x = detalj.ov, h = historikk(x).slice(0, 8);
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${OV[x].n}</h1><p>${OV[x].sted}</p></div><div class="scene">${Fig.svg(x, 0, 'lev')}</div>
    <div class="stabel"><p><b>Trener:</b> ${OV[x].m}</p>${kneTips(x)}<h2>Slik gjør du det</h2>${beskriv(x)}
    ${h.length ? `<section><h2>Dine siste runder</h2>${h.map(l => `<div class="linje rad"><span class="voks">${fin(l.dato, { day: 'numeric', month: 'long' })}</span><b>${l.pl?.length ? Math.max(...l.pl) + ' plater, ' : ''}${l.r.join(', ')}${OV[x].tid ? ' sek' : ''}</b></div>`).join('')}</section>` : ''}</div>`;
  }

  function logg() {
    const L = logger(), nå = ukeNå(), min = L.reduce((a, l) => a + (l.min || 0), 0), km = L.reduce((a, l) => a + (l.km || 0), 0);
    let pr = ''; for (let r = 0; r < 3; r++) for (let w = 1; w <= 24; w++) pr += `<i class="${gjort(w, okter(w)[r]) ? 'ja' : ''} ${w === nå ? 'na' : ''}"></i>`;
    const plan = new Set(L.filter(l => l.uke <= 24 && l.key !== 'K').map(l => l.uke + l.key)).size;
    return `<div class="topp"><h1>${plan} av 72 økter gjort</h1><p>Hver kolonne er en uke. Fylte prikker er bekreftede økter.</p></div><div class="stabel"><div class="prikker" role="img" aria-label="${plan} av 72 økter er gjort">${pr}</div>
    <div class="tre"><div><span class="tall">${L.length}</span>økter</div><div><span class="tall">${komma(Math.round(min / 6) / 10)}</span>timer</div><div><span class="tall">${komma(Math.round(km * 10) / 10)}</span>km gått</div></div>
    <p class="varsel"><b>Bekkenbunn:</b> ${Object.values(D.bb).reduce((a, n) => a + n, 0)} ganger på ${Object.keys(D.bb).length} dager</p>
    <section><h2>Alle økter</h2>${L.length ? L.map(l => `<button class="okt" data-do="logg:${esc(l.id)}">${Fig.svg(FIGUR[l.key] || 'gatur')}<span><b>${NAVN[l.key] || 'Økt'}${l.kort ? ', kort' : ''}</b><span class="dus">${fin(l.dato)}. ${Number(l.min) || 0} min${l.km ? ', ' + komma(Number(l.km)) + ' km' : ''}${l.m ? ', ' + Number(l.m) + ' m roing' : ''}</span></span><span></span></button>`).join('') : '<p class="dus">Her kommer øktene når du har bekreftet dem. Start den første fra Hjem.</p>'}</section></div>`;
  }
  function loggDetalj() {
    const l = D.log[detalj.logg]; if (!l) { detalj = null; return logg(); }
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${NAVN[l.key]}</h1><p>${fin(l.dato)}, uke ${Number(l.uke)}</p></div><div class="stabel">
    <div class="tre"><div><span class="tall">${Number(l.min) || 0}</span>minutter</div>${l.km ? `<div><span class="tall">${komma(Number(l.km))}</span>km</div>` : ''}${l.m ? `<div><span class="tall">${Number(l.m)}</span>meter rodd</div>` : ''}</div>
    ${l.folt ? `<p>Føltes: <b>${esc(l.folt)}</b>${l.kne ? `<br>Knærne: <b>${esc(l.kne)}</b>` : ''}</p>` : ''}${l.notat ? `<p class="varsel">${esc(l.notat)}</p>` : ''}
    <section>${Object.entries(l.ov || {}).filter(([x]) => OV[x]).map(([x, v]) => `<div class="linje rad"><span class="voks">${OV[x].n}</span><b>${v.pl?.length ? Math.max(...v.pl) + ' plater, ' : ''}${v.r.join(', ')}${OV[x].tid ? ' sek' : ''}</b></div>`).join('')}</section>
    ${kn('endre:' + detalj.logg, 'Endre', 'lys')}${kn('slett:log:' + detalj.logg, 'Slett økta', 'lys')}</div>`;
  }

  const MET = { vekt: ['Vekt', 'kg'], midje: ['Livvidde', 'cm'], bryst: ['Bryst', 'cm'], arm: ['Overarm', 'cm'], laar: ['Lår', 'cm'], legg: ['Legg', 'cm'], bekken: ['Bekkenbunn', 'av 10'], ro: ['Roing 10 min', 'm'] };
  const målinger = () => Object.entries(D.maal).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.dato < b.dato ? -1 : 1);
  function maal() {
    const M = målinger(), f = M[0], s = M[M.length - 1], neste = s ? pluss(s.dato, 28) : null;
    const endr = k => { const a = M.filter(m => m[k]); return a.length > 1 ? Math.round((a[a.length - 1][k] - a[0][k]) * 10) / 10 : null; };
    const dv = endr('vekt'), dm = endr('midje'), pm = n => (n > 0 ? '+' : n < 0 ? '−' : '') + komma(Math.abs(n));
    return `<div class="topp"><h1>${dv != null ? `${pm(dv)} kg siden start` : 'Målinger'}</h1><p>${dm != null ? `Livvidde ${pm(dm)} cm. ` : ''}${neste ? 'Neste måling: ' + fin(neste, { day: 'numeric', month: 'long' }) + '.' : 'Mål deg én gang i måneden, helst om morgenen før frokost.'}</p></div><div class="stabel">
    <section class="stabel" style="margin:0"><div class="chips">${Object.entries(MET).map(([k, v]) => `<button data-do="met:${k}" aria-pressed="${k === metrikk}">${v[0]}</button>`).join('')}</div><svg id="graf" role="img" aria-label="Graf over ${MET[metrikk][0].toLowerCase()}"></svg>${metrikk === 'vekt' ? '<p class="dus">Stiplet linje er planen, fra 98,5 til 90 kg.</p>' : ''}</section>
    <section class="stabel" style="margin:0"><h2>${måling.id ? 'Endre måling' : 'Ny måling'}</h2><div class="felter"><label style="grid-column:1/-1">Dato<input type="date" id="m-dato" value="${måling.dato || idag()}"></label>
    ${Object.entries(MET).map(([k, v]) => `<label>${v[0]} (${v[1]})<input id="m-${k}" inputmode="decimal" autocomplete="off" value="${esc(måling[k] ?? '')}"></label>`).join('')}</div>
    <details><summary>Hvor skal jeg måle?</summary><ul><li>Livvidde: rundt magen i navlehøyde, etter at du har pustet rolig ut.</li><li>Bryst: rundt brystet i høyde med brystvortene.</li><li>Overarm: på det tykkeste, med armen avslappet.</li><li>Lår: midt mellom hofte og kne.</li><li>Legg: på det tykkeste, mens du står.</li><li>Bekkenbunn: din egen vurdering fra 1 til 10 av hvor godt det fungerer. Bruk samme målestokk hver gang.</li><li>Roing: så langt du kommer på 10 minutter på nivå 4. Ta det i rolig tempo den første gangen.</li></ul><p>Du trenger ikke fylle ut alt. Bruk samme side av kroppen hver gang.</p></details>
    <p id="m-feil" role="alert" style="color:var(--korT)"></p>${kn('lagremaal', 'Lagre målingen')}${måling.id ? kn('avbrytmaal', 'Avbryt', 'lys') : ''}</section>
    ${M.length ? `<section><h2>Tidligere målinger</h2>${[...M].reverse().map(m => `<div class="linje"><div class="rad"><b class="voks">${fin(m.dato, { day: 'numeric', month: 'long', year: 'numeric' })}</b><button class="lenke" data-do="endremaal:${esc(m.id)}">Endre</button><button class="lenke" data-do="slett:maal:${esc(m.id)}">Slett</button></div><p>${Object.entries(MET).filter(([k]) => m[k]).map(([k, v]) => `${v[0]} ${komma(Number(m[k]))} ${v[1]}`).join(', ')}</p></div>`).join('')}</section>` : ''}</div>`;
  }
  function tegnGraf() {
    const el = $('graf'); if (!el) return;
    const W = el.clientWidth || 340, H = 230, v = metrikk === 'vekt', pts = målinger().filter(m => m[metrikk]).map(m => [m.dato, Number(m[metrikk])]);
    if (!pts.length && !v) { el.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--dus)" font-size="16">Grafen kommer etter første måling</text>`; return; }
    const s0 = innst().start, s1 = pluss(s0, 167), mål = v ? [[s0, 98.5], [s1, 90]] : [], alle = [...pts, ...mål];
    let x0 = alle.map(p => p[0]).sort()[0], x1 = alle.map(p => p[0]).sort().pop(); if (x0 === x1) x1 = pluss(x0, 28);
    let lo = Math.min(...alle.map(p => p[1])), hi = Math.max(...alle.map(p => p[1])); const luft = Math.max((hi - lo) * .15, 1); lo -= luft; hi += luft;
    const X = d => 44 + dager(x0, d) / dager(x0, x1) * (W - 70), Y = n => 16 + (hi - n) / (hi - lo) * (H - 50), sti = a => a.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
    let g = ''; for (let i = 0; i < 4; i++) { const n = lo + (hi - lo) * i / 3; g += `<line x1="44" x2="${W - 10}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--strek)"/><text x="38" y="${Y(n) + 5}" text-anchor="end" font-size="14" fill="var(--dus)">${Math.round(n)}</text>`; }
    const u = pts[pts.length - 1];
    el.innerHTML = g + `<text x="44" y="${H - 6}" font-size="14" fill="var(--dus)">${kortD(x0)}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end" font-size="14" fill="var(--dus)">${kortD(x1)}</text>`
      + (v ? `<path d="${sti(mål)}" fill="none" stroke="var(--sjo2)" stroke-width="2" stroke-dasharray="6 6"/>` : '') + `<path d="${sti(pts)}" fill="none" stroke="var(--korT)" stroke-width="4" stroke-linejoin="round"/>` + pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="var(--korT)"/>`).join('')
      + (u ? `<text x="${Math.min(X(u[0]) + 10, W - 40)}" y="${Math.max(16, Y(u[1]) - 12)}" font-size="17" font-weight="600" fill="var(--ink)">${komma(u[1])}</text>` : '');
  }

  function plan() {
    const i = innst(), nå = ukeNå(), slutt = pluss(i.start, 167);
    return `<div class="topp"><h1>Planen din</h1><p>Fra ${fin(i.start, { day: 'numeric', month: 'long' })} til ${fin(slutt, { day: 'numeric', month: 'long', year: 'numeric' })}. Målet er rundt 90 kg, bedre kondisjon og mer styrke.</p></div><div class="stabel">
    <section>${FASER.map(([a, b, n, t]) => `<div class="linje"><h3>${n}${nå >= a && nå <= b ? ' (nå)' : ''}</h3><p class="dus">Uke ${a}–${b}, ${kortD(ukeMan(a))}–${kortD(pluss(ukeMan(b), 6))}</p><p>${t}</p></div>`).join('')}<p style="margin-top:12px">Uke 8, 12, 16 og 20 er lette uker. Appen gir deg da færre runder og lettere vekt.</p></section>
    <section><details><summary>Når øker jeg vekta?</summary><p>Når du klarer høyeste antall repetisjoner i alle runder to økter på rad, foreslår appen én plate mer. Du bestemmer selv.</p></details>
    <details><summary>Knærne</summary><ul><li>Litt ubehag, omtrent 3 av 10, er greit hvis det har gitt seg til neste dag.</li><li>Blir det verre, går du ned i vekt eller dybde. Øk dybden før vekta.</li><li>Sterke lår, hofter og legger støtter knærne. Bakside lår og balanse er ekstra viktig når leddene er litt løse.</li><li>Unngå vridning, hopp, dype knebøy og løping i nedoverbakke.</li><li>Kjennes kneet ustøtt, stopper du øvelsen.</li><li>Ta med planen til en fysioterapeut, så får du testet stabiliteten og tilpasset beinøvelsene.</li><li>La lege eller fysioterapeut se på kneet hvis det er hovent, låser seg, svikter eller gjør vondt om natta.</li></ul></details>
    <details><summary>Bekkenbunn og blodsirkulasjon</summary><ul><li>Sterk bekkenbunn holder bedre på blodet i underlivet. Kondisjon gjør blodårene friskere, så mer blod kommer fram. Du trenger begge deler.</li><li>Knip to ganger om dagen: liggende i uke 1–3, sittende i uke 4–8 og stående fra uke 9.</li><li>Regn med omtrent tre måneder før du kan bedømme virkningen.</li><li>Kondisjonen trappes opp mot rundt 160 minutter i uka. Den fjerde økta kommer i uke 4.</li><li>Nikotin og mye alkohol virker mot deg. Mindre mage og nok søvn hjelper.</li><li>Får du vondt i bekkenet, eller blir det vanskelig å late vannet, stopper du knipeøvelsene og spør lege eller fysioterapeut.</li><li>Er plagene der i flere uker, bør fastlegen sjekke blodtrykk, blodsukker og kolesterol. Det kan være et tidlig tegn på trange blodårer.</li></ul></details>
    <details><summary>Større armer og legger</summary><ul><li>Biceps og triceps får egne runder i begge hjemmeøktene, og hjelper til i brystpress, nedtrekk og roing.</li><li>Leggene får 12–20 repetisjoner i begge hjemmeøktene. De tåler mye, men trenger tid.</li><li>De siste repetisjonene skal være tunge, men teknikken skal holde.</li><li>Styrken øker ofte på 2–4 uker. Synlig forskjell tar gjerne 8–12 uker.</li><li>Får du i deg nok protein og går rolig ned i vekt, er det lettere å bygge muskler samtidig.</li></ul></details>
    <details><summary>Mat som hjelper</summary><ul><li>Ta 30–40 g protein i hvert hovedmåltid: fisk, kylling, kjøtt, egg eller skyr.</li><li>Fyll halve middagstallerkenen med grønnsaker.</li><li>Kutt først i brus, juice, alkohol, snacks og kveldsmat du ikke trenger.</li><li>Går du ned mer enn 1 kg i uka over flere uker, spiser du litt mer. Ellers kan du miste muskler.</li></ul></details>
    <details><summary>Fra kveld til tidlig morgen</summary><ul><li>Tren på kvelden til og med uke 8. Vær helst ferdig 1–2 timer før leggetid.</li><li>Flytt én hjemmeøkt til morgenen fra uke 9.</li><li>Legg fram klærne kvelden før, og drikk et glass vann når du står opp.</li><li>Varm opp i 8–10 minutter om morgenen, og ta første runde lett.</li></ul></details>
    <details><summary>Sikkerhet</summary><ul><li><b>Stopp og ring 113</b> ved brystsmerter eller trykk i brystet, uvanlig tung pust, eller hvis du besvimer.</li><li>Snakk med fastlegen før du starter hvis du har hjertesykdom, høyt blodtrykk, diabetes, bruker faste medisiner eller får ubehag i brystet når du anstrenger deg.</li><li>Stølhet i 1–3 dager er normalt. Skarp smerte i et ledd er ikke det.</li><li>Sjekk at vaierne ligger i sporet på alle trinsene før du starter.</li><li>Legg aldri ekstra vekt på vektmagasinet, og la ikke barn bruke apparatet uten tilsyn.</li></ul></details>
    <details><summary>Vært syk eller borte?</summary><p>Etter en uke uten trening utsetter du planen én uke. Har du vært borte i to uker eller mer, utsetter du så mange uker at du starter to uker før der du slapp.</p>${kn('skyv:7', 'Utsett planen én uke', 'lys')}<button class="lenke" data-do="skyv:-7">Start planen én uke tidligere</button></details></section>
    <section class="stabel" style="margin:0"><h2>Innstillinger</h2><label>Startdato (en mandag)<input type="date" id="startdato" value="${i.start}"></label><div class="rad"><span class="voks">Lyd ved pauser og intervaller</span><button class="kn lys liten" data-do="lyd" aria-pressed="${i.lyd}">${i.lyd ? 'På' : 'Av'}</button></div><p class="dus" id="status">${statusTekst()}</p>
    <details><summary>Sikkerhetskopi</summary><p>Skal du bytte telefon, kopierer du alt herfra og limer det inn på den nye.</p>${kn('kopier', 'Kopier alt', 'lys')}<label>Lim inn en kopi<textarea id="innkopi"></textarea></label>${kn('hentinn', 'Hent inn kopien', 'lys')}<p id="kopisvar" role="status"></p></details></section></div>`;
  }

  // ---------- Øktmodus ----------
  const lagreØkt = () => skriv('okt', økt);
  function start(k, w, kort) {
    const p = pw(w); vekkLyd(); holdVåken(); lukk(); detalj = null; skjema = null;
    økt = { k, w, kort: !!kort, i: 0, steg: lagSteg(k, p, kort, byttNå()), t0: Date.now(), ov: {}, pl: {}, rep: null, m: null, km: null, pause: 0, kl: null };
    nyttSteg(); vis(1);
  }
  function nyttSteg() {
    const s = økt.steg[økt.i]; if (!s) return;
    if (s.t === 'sett') { økt.rep = økt.ov[s.ex]?.r?.[s.r - 1] ?? s.hi; if (OV[s.ex].pl && økt.pl[s.ex] == null) økt.pl[s.ex] = forslag(s.ex, pw(økt.w)).pl; }
    økt.kl = { gått: 0, fra: null, del: 0, sek: s.t === 'tid' ? s.del.reduce((a, d) => a + d.sek, 0) : s.hi };
    lagreØkt();
  }
  const gått = () => { const k = økt.kl; return k.gått + (k.fra ? (Date.now() - k.fra) / 1000 : 0); };
  const delNå = (s, g) => { let a = 0; for (let i = 0; i < s.del.length; i++) { if (g < a + s.del[i].sek) return [i, a + s.del[i].sek - g]; a += s.del[i].sek; } return [s.del.length - 1, 0]; };
  function visØkt() {
    const s = økt.steg[økt.i], o = OV[s.ex], n = økt.steg.length, pw_ = pw(økt.w);
    const topp = `<div class="okttopp"><div class="rad"><button class="lenke" data-do="avslutt">Avslutt</button><span class="voks dus" style="text-align:center">${NAVN[økt.k]}, steg ${økt.i + 1} av ${n}</span>${økt.i ? '<button class="lenke" data-do="bak">Forrige</button>' : '<span style="width:64px"></span>'}</div><div class="frem"><i style="width:${økt.i / n * 100}%"></i></div></div><div class="scene" id="scene">${o.bb ? Fig.svg(s.ex, s.del[delNå(s, gått())[0]].hardt ? 1 : 0) : Fig.svg(s.ex, 0, 'lev')}</div>`;
    const hjelp = `<details><summary>Slik gjør du det</summary>${beskriv(s.ex)}</details>`;
    if (s.t === 'tid') {
      const [d, r] = delNå(s, gått());
      return topp + `<div class="stabel"><div style="text-align:center"><h2 id="delnavn">${s.del[d].n}</h2><div class="tall klokke" id="klokke">${mmss(r)}</div><p class="dus" id="deretter">${neste(s, d)}</p></div>${s.info ? `<p class="varsel">${s.info}</p>` : ''}${kneTips(s.ex)}
        ${s.spor ? `<label>${s.spor === 'm' ? 'Meter på skjermen (valgfritt)' : 'Kilometer (valgfritt)'}<input id="spor" inputmode="decimal" autocomplete="off" value="${esc(økt[s.spor] ?? '')}"></label>` : ''}${hjelp}</div>
        <div class="bunn">${kn('klokke', økt.kl.fra ? 'Pause' : gått() ? 'Fortsett' : 'Start klokka', økt.kl.fra ? 'lys' : '')}${kn('ferdig', o.bb ? 'Ferdig, lagre' : økt.i + 1 === n ? 'Ferdig, gå til bekreftelse' : 'Ferdig, neste øvelse', økt.kl.fra || gått() ? '' : 'lys')}</div>`;
    }
    const f = forslag(s.ex, pw_), hviler = økt.pause > Date.now();
    const steg = (navn, verdi, id, enhet) => `<div class="steg"><button data-do="${id}:-1" aria-label="${navn}, én mindre">−</button><div><span class="tall" id="v-${id}">${verdi}</span><br>${enhet}</div><button data-do="${id}:1" aria-label="${navn}, én mer">+</button></div>`;
    const reps = s.lo === s.hi ? s.hi : `${s.lo}–${s.hi}`;
    return topp + `<div class="stabel"><div><h1>${o.n}</h1><p>Runde ${s.r} av ${s.av}. Mål: <b>${reps} ${o.tid ? 'sekunder' : 'repetisjoner'}${o.side ? (o.tid ? ' per side' : ' per bein') : ''}</b></p>${f.tekst ? `<p class="dus">${f.tekst}</p>` : ''}</div>${s.r === 1 ? kneTips(s.ex) : ''}
      ${hviler ? `<div class="pause"><div class="rad"><span class="voks">Pause. Gjør deg klar til ${o.n.toLowerCase()}.</span><span class="tall" id="hvile">${mmss((økt.pause - Date.now()) / 1000)}</span></div><div class="to">${kn('merpause', '+30 sek')}${kn('hoppause', 'Jeg er klar')}</div></div>` : ''}
      ${o.tid ? `<div class="tall klokke" id="klokke">${mmss(Math.max(0, s.hi - gått()))}</div>${kn('klokke', økt.kl.fra ? 'Stopp klokka' : 'Start nedtelling', 'lys')}` : ''}
      ${o.pl ? `<div class="to">${steg('Plater', økt.pl[s.ex], 'pl', 'plater')}${steg('Repetisjoner', økt.rep, 'rep', 'repetisjoner')}</div>` : steg(o.tid ? 'Sekunder' : 'Repetisjoner', økt.rep, 'rep', o.tid ? 'sekunder' : 'repetisjoner')}
      ${hjelp}<div class="rad" style="flex-wrap:wrap">${o.bytt ? `<button class="lenke" data-do="bytt">Bytt til ${OV[o.bytt].n.toLowerCase()}</button>` : ''}<button class="lenke" data-do="hopp">Hopp over øvelsen</button></div></div>
      <div class="bunn">${kn('sett', 'Runden er ferdig')}</div>`;
  }
  const neste = (s, d) => s.del[d + 1] ? `Deretter: ${s.del[d + 1].n.toLowerCase()}, ${mmss(s.del[d + 1].sek)}` : s.del.length > 1 ? 'Siste del' : '';
  function videre(pause) {
    if (økt.steg[økt.i].t === 'tid') lesSpor();
    økt.i++; økt.pause = pause && økt.steg[økt.i]?.t === 'sett' ? Date.now() + pause * 1000 : 0;
    if (økt.i >= økt.steg.length) return tilBekreft();
    nyttSteg(); vis(1);
  }
  const lesSpor = () => { const e = $('spor'), s = økt.steg[økt.i]; if (e && s.spor) økt[s.spor] = tall(e.value); };
  function tilBekreft() {
    if (økt.k === 'P') { // Lagres rett inn, uten bekreftelsesskjema.
      const d = iso(new Date(økt.t0)); if (gått() >= 60) D.bb[d] = (D.bb[d] || 0) + 1;
      const nok = gått() >= 60; skriv('data', D); økt = null; skriv('okt', null); tab = 'hjem'; vis(1); try { våken?.release(); } catch { }
      return dialog(nok ? 'Lagret' : 'Ikke lagret', nok ? `Bekkenbunn er gjort ${D.bb[d]} ${D.bb[d] > 1 ? 'ganger' : 'gang'} i dag.` : 'Du må holde på i minst ett minutt for at det skal telle.', kn('lukk', 'Fint'));
    }
    const min = Math.min(240, Math.max(1, Math.round((Date.now() - økt.t0) / 60000))), ov = {};
    for (const [x, v] of Object.entries(økt.ov)) { const r = v.r.filter(n => n != null); if (r.length) ov[x] = { r, ...(OV[x].pl ? { pl: v.pl.filter(n => n != null) } : {}) }; }
    skjema = { ny: 1, key: økt.k, uke: økt.w, kort: økt.kort, dato: iso(new Date(økt.t0)), min, m: økt.m, km: økt.km, ov, folt: 'Passe', notat: '' };
    økt = null; skriv('okt', null); skriv('skjema', skjema); vis(1);
  }
  function bekreft() {
    const s = skjema, ro = s.key !== 'G' && !(s.key === 'K' && (s.km != null || (s.m == null && innst().bytte.K)));
    return `<div class="topp"><h1>${s.id ? 'Endre økta' : 'Bekreft økta'}</h1><p>${NAVN[s.key]}, uke ${s.uke}</p></div><div class="stabel">
    ${Object.keys(s.ov || {}).length ? `<section>${Object.entries(s.ov).map(([x, v]) => `<div class="linje rad"><span class="voks">${OV[x].n}</span><b>${v.pl?.length ? Math.max(...v.pl) + ' plater, ' : ''}${v.r.join(', ')}</b></div>`).join('')}</section>` : ''}
    <section class="stabel" style="margin:0"><h2>Hvordan føltes det?</h2><div class="valg">${['Lett', 'Passe', 'Tungt'].map(f => `<button data-do="folt:${f}" aria-pressed="${s.folt === f}">${f}</button>`).join('')}</div><h2>Hvordan var knærne?</h2><div class="valg">${['Bra', 'Litt vondt', 'Vondt'].map(f => `<button data-do="kne:${f}" aria-pressed="${s.kne === f}">${f}</button>`).join('')}</div>${s.kne === 'Vondt' ? '<p class="varsel">Neste økt får mildere beinøvelser. Er kneet hovent, varmt, låser seg eller svikter, bør du la en lege eller fysioterapeut se på det før du trener beina igjen.</p>' : s.kne === 'Litt vondt' ? '<p class="varsel">Greit hvis det har gitt seg til i morgen. Appen øker ikke vekta på beina neste gang.</p>' : ''}</section>
    <div class="felter"><label>Dato<input type="date" id="b-dato" value="${s.dato}"></label><label>Minutter<input id="b-min" inputmode="numeric" value="${s.min ?? ''}"></label>${ro ? `<label style="grid-column:1/-1">Meter på romaskina<input id="b-m" inputmode="numeric" value="${s.m ?? ''}"></label>` : `<label style="grid-column:1/-1">Kilometer<input id="b-km" inputmode="decimal" value="${s.km != null ? komma(s.km) : ''}"></label>`}</div>
    <label>Notat (valgfritt)<textarea id="b-notat">${esc(s.notat)}</textarea></label>
    ${kn('bekreft', s.id ? 'Lagre endringene' : 'Bekreft og lagre')}${kn('avbryt', s.id ? 'Avbryt' : 'Forkast økta', 'lys')}</div>`;
  }
  const lesSkjema = () => { if (!skjema || !$('b-dato')) return; skjema.dato = $('b-dato').value || skjema.dato; skjema.min = tall($('b-min').value); if ($('b-m')) skjema.m = tall($('b-m').value); if ($('b-km')) skjema.km = tall($('b-km').value); skjema.notat = $('b-notat').value.slice(0, 1000); if (skjema.ny) skriv('skjema', skjema); };
  const lesMåling = () => { if (!$('m-dato')) return; måling.dato = $('m-dato').value; for (const k in MET) måling[k] = $('m-' + k).value; };

  // ---------- Visning ----------
  function vis(tilTopp) {
    const a = $('app'), i = !!(økt || skjema);
    a.className = økt ? 'iokt' : '';
    a.innerHTML = økt ? visØkt() : skjema ? bekreft() : detalj?.ov ? ovelse() : detalj?.logg ? loggDetalj() : detalj?.k ? seØkt() : { hjem, ovelser, logg, maal, plan }[tab]();
    $('nav').style.display = i ? 'none' : '';
    $('nav').innerHTML = [['hjem', 'Hjem'], ['ovelser', 'Øvelser'], ['logg', 'Logg'], ['maal', 'Målinger'], ['plan', 'Plan']].map(([k, n]) => `<button data-do="tab:${k}" ${tab === k ? 'aria-current="page"' : ''}>${svgI(IK[k])}${n}</button>`).join('');
    if (tab === 'maal') tegnGraf();
    if (tilTopp) scrollTo(0, 0);
  }

  const G = {
    tab: k => { lesMåling(); tab = k; detalj = null; visUke = null; vis(1); },
    uke: w => { visUke = +w; vis(1); },
    se: (k, w) => { detalj = { k, w: +w }; vis(1); },
    ov: x => { detalj = { ov: x, fra: detalj }; vis(1); },
    logg: id => { detalj = { logg: id }; vis(1); },
    tilbake: () => { detalj = detalj?.fra || null; vis(1); },
    start: (k, w) => { if (les('okt', null)) return dialog('Forkaste økta du holdt på med?', 'Du har en økt som ikke er ferdig.', kn('lukk;fortsett', 'Fortsett den gamle') + kn(`nystart:${k}:${w}`, 'Forkast og start ny', 'lys')); start(k, +w); },
    nystart: (k, w) => start(k, +w), kort: (k, w) => start(k, +w, 1),
    fortsett: () => { lukk(); vekkLyd(); holdVåken(); økt = les('okt', null); vis(1); },
    manuell: (k, w) => { skjema = { ny: 1, key: k, uke: +w, dato: idag(), min: varighet(k, pw(+w)), m: null, km: null, ov: {}, folt: 'Passe', notat: '' }; detalj = null; vis(1); },
    byttk: () => { const b = { ...innst().bytte }; if (b.K) delete b.K; else b.K = 'gatur'; lagre('innst', 'plan', { ...innst(), bytte: b }); vis(); },
    startnaa: () => dialog('Starte denne uka?', `Uke 1 blir da ${kortD(mandag(idag()))}–${kortD(pluss(mandag(idag()), 6))}. Du kan endre startdatoen under Plan.`, kn('startok', 'Ja, start nå') + kn('lukk', 'Nei, vent', 'lys')),
    startok: () => { lagre('innst', 'plan', { ...innst(), start: mandag(idag()) }); lukk(); vis(1); },
    lukk,
    klokke: () => { vekkLyd(); lesSpor(); const k = økt.kl; if (k.fra) { k.gått = gått(); k.fra = null; } else { if (OV[økt.steg[økt.i].ex].tid && k.gått >= k.sek) k.gått = 0; k.fra = Date.now(); økt.pause = 0; } lagreØkt(); vis(); },
    ferdig: () => videre(),
    pl: n => { const x = økt.steg[økt.i].ex; økt.pl[x] = Math.min(13, Math.max(1, økt.pl[x] + +n)); $('v-pl').textContent = økt.pl[x]; lagreØkt(); },
    rep: n => { const s = økt.steg[økt.i]; økt.rep = Math.max(0, økt.rep + +n * (OV[s.ex].tid ? 5 : 1)); $('v-rep').textContent = økt.rep; lagreØkt(); },
    sett: () => { vekkLyd(); const s = økt.steg[økt.i], v = økt.ov[s.ex] ??= { r: [], pl: [] }; v.r[s.r - 1] = økt.rep; if (OV[s.ex].pl) v.pl[s.r - 1] = økt.pl[s.ex]; videre(s.pause); },
    merpause: () => { økt.pause = Math.max(Date.now(), økt.pause) + 30000; lagreØkt(); vis(); },
    hoppause: () => { økt.pause = 0; lagreØkt(); vis(); },
    bak: () => { lesSpor(); økt.i--; økt.pause = 0; nyttSteg(); vis(1); },
    hopp: () => { const x = økt.steg[økt.i].ex, i = økt.i; økt.steg = økt.steg.filter((s, j) => j < i || s.ex !== x); økt.pause = 0; if (økt.i >= økt.steg.length) return tilBekreft(); nyttSteg(); vis(1); },
    bytt: () => { const s = økt.steg[økt.i], x = s.ex, y = OV[x].bytt, d = dose(y, pw(økt.w)); økt.steg = økt.steg.map((q, j) => j >= økt.i && q.ex === x ? { ...q, ex: y, lo: d.lo, hi: d.hi } : q); const b = { ...innst().bytte }, orig = Object.keys(b).find(k => b[k] === x) || x; if (orig === y) delete b[orig]; else b[orig] = y; lagre('innst', 'plan', { ...innst(), bytte: b }); nyttSteg(); vis(1); },
    avslutt: () => dialog('Avslutte økta?', 'Du kan lagre det du har gjort så langt, eller ta en pause og fortsette senere.', kn('lagredel', 'Lagre det jeg har gjort') + kn('senere', 'Fortsett senere', 'lys') + kn('forkast', 'Forkast økta', 'lys') + kn('lukk', 'Tilbake til økta', 'lys')),
    lagredel: () => { lukk(); lesSpor(); tilBekreft(); },
    senere: () => { lukk(); lesSpor(); if (økt.kl.fra) { økt.kl.gått = gått(); økt.kl.fra = null; } lagreØkt(); økt = null; vis(1); },
    forkast: () => { lukk(); økt = null; skriv('okt', null); vis(1); },
    kopier: async () => { const t = JSON.stringify(D); try { await navigator.clipboard.writeText(t); $('kopisvar').textContent = 'Kopiert. Lim det inn i en melding eller et notat til deg selv.'; } catch { $('innkopi').value = t; $('innkopi').select(); $('kopisvar').textContent = 'Merk teksten i feltet, og kopier den.'; } },
    hentinn: () => { try { const n = JSON.parse($('innkopi').value); if (!n || typeof n.log !== 'object' || typeof n.maal !== 'object') throw 0; D = { log: {}, maal: {}, innst: {}, bb: {}, ...n }; skriv('data', D); vis(1); dialog('Kopien er hentet inn', 'Alle økter og målinger er på plass.', kn('lukk', 'Fint')); } catch { $('kopisvar').textContent = 'Det gikk ikke. Lim inn hele teksten du kopierte.'; } },
    kne: f => { lesSkjema(); skjema.kne = skjema.kne === f ? '' : f; vis(); },
    folt: f => { lesSkjema(); skjema.folt = f; vis(); },
    bekreft: () => { lesSkjema(); const { ny, id, ...s } = skjema; if (s.dato > idag()) s.dato = idag(); lagre('log', id || 'o' + Date.now(), { ...s, ts: s.ts || Date.now() }); skjema = null; skriv('skjema', null); tab = id ? 'logg' : 'hjem'; if (!id) { const g = okter(pw(s.uke)).filter(k => gjort(s.uke, k)).length; dialog('Økta er lagret', s.key === 'K' ? `Du har ${kondUke(s.uke)} minutter kondisjon i uke ${s.uke}.` : g >= 3 ? 'Alle tre øktene denne uka er gjort. Bra jobba!' : `Du har gjort ${g} av 3 økter i uke ${s.uke}.`, kn('lukk', 'Fint')); } vis(1); try { våken?.release(); } catch { } },
    avbryt: () => { if (skjema.id) { skjema = null; return vis(1); } dialog('Forkaste økta?', 'Da blir den ikke lagret i loggen.', kn('forkastskjema', 'Forkast') + kn('lukk', 'Nei, gå tilbake', 'lys')); },
    forkastskjema: () => { lukk(); skjema = null; skriv('skjema', null); vis(1); },
    endre: id => { skjema = { ...D.log[id], id }; detalj = null; vis(1); },
    slett: (kol, id) => dialog(kol === 'log' ? 'Slette økta?' : 'Slette målingen?', 'Dette kan ikke angres.', kn(`slettok:${kol}:${id}`, 'Slett') + kn('lukk', 'Behold', 'lys')),
    slettok: (kol, id) => { lagre(kol, id, null); lukk(); detalj = null; vis(1); },
    met: k => { lesMåling(); metrikk = k; vis(); },
    lagremaal: () => { lesMåling(); const m = { dato: måling.dato || idag() }; for (const k in MET) { const n = tall(måling[k]); if (n) m[k] = n; else if (String(måling[k]).trim()) return $('m-feil').textContent = `Sjekk feltet «${MET[k][0]}». Skriv bare tall, for eksempel 98,5.`; } if (Object.keys(m).length < 2) return $('m-feil').textContent = 'Fyll ut minst ett felt.'; lagre('maal', måling.id || 'm' + Date.now(), m); måling = {}; vis(1); },
    endremaal: id => { const m = D.maal[id]; måling = { id, dato: m.dato }; for (const k in MET) if (m[k]) måling[k] = komma(m[k]); vis(); $('m-dato').scrollIntoView({ block: 'center' }); },
    avbrytmaal: () => { måling = {}; vis(1); },
    skyv: n => { lagre('innst', 'plan', { ...innst(), start: pluss(innst().start, +n) }); vis(1); },
    lyd: () => { lagre('innst', 'plan', { ...innst(), lyd: !innst().lyd }); vekkLyd(); vis(); setTimeout(pip, 50); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; for (const d of b.dataset.do.split(';')) { const [f, ...a] = d.split(':'); G[f]?.(...a); } });
  document.addEventListener('change', e => { if (e.target.id === 'startdato' && e.target.value) { lagre('innst', 'plan', { ...innst(), start: mandag(e.target.value) }); vis(); } });
  document.addEventListener('input', () => { if (skjema) lesSkjema(); else if (økt) { lesSpor(); lagreØkt(); } else if (tab === 'maal') lesMåling(); });

  let hvilte = false;
  setInterval(() => {
    if (!økt) return; const s = økt.steg[økt.i]; if (!s) return;
    const h = $('hvile'); if (h) { const r = (økt.pause - Date.now()) / 1000; h.textContent = mmss(r); hvilte = true; if (r <= 0) { økt.pause = 0; hvilte = false; pip(2); vis(); } }
    if (!økt.kl.fra) return; const g = gått(), kl = $('klokke'); if (!kl) return;
    if (s.t === 'sett') { kl.textContent = mmss(s.hi - g); if (g >= s.hi) { økt.kl.gått = s.hi; økt.kl.fra = null; pip(2); vis(); } return; }
    const [d, r] = delNå(s, g); kl.textContent = mmss(r);
    if (d !== økt.kl.del) { økt.kl.del = d; $('delnavn').textContent = s.del[d].n; $('deretter').textContent = neste(s, d); if (OV[s.ex].bb) $('scene').innerHTML = Fig.svg(s.ex, s.del[d].hardt ? 1 : 0); pip(s.del[d].hardt ? 2 : 1); lagreØkt(); }
    if (g >= økt.kl.sek) { økt.kl.gått = økt.kl.sek; økt.kl.fra = null; pip(2); lesSpor(); lagreØkt(); if (økt.k === 'P') return videre(); vis(); }
  }, 250);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (økt) holdVåken(); else if (!skjema && tab === 'hjem' && !detalj) vis(); } });
  let bredde = innerWidth; addEventListener('resize', () => { if (innerWidth !== bredde) { bredde = innerWidth; tegnGraf(); } });

  navigator.serviceWorker?.register('sw.js').catch(() => { });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => { lesMåling(); lesSkjema(); return { tab, visUke, detalj, måling, metrikk, åpen: !!økt, økt, skjema }; });
  const oppstart = d => {
    if (d?.tab) ({ tab, visUke, detalj, måling, metrikk } = d);
    if (d?.økt) økt = d.økt; skjema = d?.skjema || les('skjema', null);
    vis(); try { navigator.storage?.persist?.(); } catch { }
  };
  if (hot?.ready) hot.ready(oppstart); else oppstart(hot?.data);
}
