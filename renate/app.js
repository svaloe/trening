// Trening Renate: visning, øktmodus, logg og målinger.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const les = (k, std) => { try { return JSON.parse(localStorage.getItem('renate.' + k)) ?? std; } catch { return std; } };
  const skriv = (k, v) => { try { localStorage.setItem('renate.' + k, JSON.stringify(v)); } catch { } };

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

  // ---------- Lagring: bare i denne telefonen ----------
  const STD = { start: null, bytte: {}, lyd: true, maalvekt: null, vekt: true };
  let D = { log: {}, maal: {}, innst: {}, vane: {}, brus: {}, bonus: {}, bb: {}, ...les('data', {}) };
  const innst = () => { const i = { ...STD, ...(D.innst.plan || {}) }; i.start ||= idag() < '2027-01-02' ? '2027-01-02' : idag(); return i; };
  function lagre(kol, id, obj) { if (obj) D[kol][id] = obj; else delete D[kol][id]; skriv('data', D); }
  const statusTekst = () => 'Alt du skriver inn, lagres bare i denne telefonen.';

  // ---------- Planen ----------
  let tab = 'hjem', visUke = null, økt = null, skjema = null, detalj = null, måling = {}, metrikk = 'energi', velkommen = !D.innst.plan, vf = {}, vs = 0;
  { const v = les('velk', null); if (v) ({ vf, vs, velkommen } = v); }
  const ukeNå = () => Math.floor(dager(innst().start, idag()) / 7) + 1;
  const ukeMan = w => pluss(innst().start, (w - 1) * 7);
  const pw = w => Math.min(24, Math.max(1, w));
  const logger = () => Object.entries(D.log).map(([id, l]) => ({ id, ...l })).sort((a, b) => a.dato < b.dato ? 1 : a.dato > b.dato ? -1 : (b.ts || 0) - (a.ts || 0));
  const gjort = (w, k) => logger().find(l => l.uke === w && l.key === k && l.dato >= ukeMan(w));
  const historikk = (ex, unntatt) => logger().filter(l => l.id !== unntatt && l.ov?.[ex]?.r?.length).map(l => ({ dato: l.dato, ...l.ov[ex] }));
  function forslag(ex, w) {
    const o = OV[ex]; if (!o.pl) return { pl: null };
    const h = historikk(ex), d = dose(ex, w); if (!h.length) return { pl: o.pl, tekst: 'Første gang. Start lett, og juster til du kunne tatt 3–4 til.' };
    const p = x => Math.max(...x.pl), sist = p(h[0]);
    if (LETT.includes(w)) return { pl: Math.max(1, sist - 1), tekst: 'Lett uke. Ta én plate mindre enn sist.' };
    const full = x => x.r.length >= Math.min(2, d.sett) && x.r.every(r => r >= d.hi);
    if (h[1] && p(h[1]) === sist && full(h[0]) && full(h[1]) && sist < 13) return { pl: sist + 1, tekst: `Du klarte ${d.hi} i alle runder to ganger på rad. Prøv én plate mer.` };
    return { pl: sist, tekst: `Sist: ${plt(sist)}, ${h[0].r.join(', ')} repetisjoner.` };
  }
  const doseTekst = (ex, w) => { const d = dose(ex, w), r = d.lo === d.hi ? d.hi : `${d.lo}–${d.hi}`; return `${d.sett} runder × ${r}${OV[ex].tid ? ' sekunder' : ''}${OV[ex].side ? (OV[ex].tid ? ' per side' : ' per bein') : ''}`; };

  const plt = n => n + (n === 1 ? ' plate' : ' plater');

  const UD = ['Sø', 'Ma', 'Ti', 'On', 'To', 'Fr', 'Lø'];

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
    const siste = Object.values(D.maal).map(m => m.dato).sort().pop(), trengerMål = !siste || dager(siste, idag()) >= 14;
    const F = FASER[fase(p)];
    return `<div class="topp"><h1>${w > 24 ? 'Etter planen' : 'Uke ' + w + ' av 24'}</h1><p>${F[2]}${LETT.includes(p) ? ', lett uke' : ''}. ${kortD(ukeMan(w))}–${kortD(pluss(ukeMan(w), 6))}</p>
      <div class="rad" style="margin-top:12px">${w > 1 ? `<button class="kn lys liten" data-do="uke:${w - 1}">Forrige uke</button>` : ''}${w < Math.max(24, nå) ? `<button class="kn lys liten" data-do="uke:${w + 1}">Neste uke</button>` : ''}</div></div>
    <div class="stabel">
    ${meldKort()}
    ${les('okt', null) ? `<div class="varsel stabel" style="margin:0"><h3>Du har en økt som ikke er ferdig</h3>${kn('fortsett', 'Fortsett økta')}</div>` : ''}
    ${før && w === 1 ? `<div class="varsel"><p>Planen starter ${fin(innst().start)}. Bruk gjerne dagene før til å se på øvelsene.</p><button class="lenke" data-do="startnaa">Start i dag</button></div>` : ''}
    ${nk ? `<section class="neste">${Fig.svg(FIGUR[nk], 0, 'lev')}<div class="stabel" style="margin:0"><div><h2>Neste: ${NAVN[nk]}</h2><p class="dus">${innhold(nk, p)} Omtrent ${varighet(nk, p)} minutter.</p></div>
      ${før || framtid ? kn(`se:${nk}:${w}`, 'Se hva økta inneholder') : kn(`start:${nk}:${w}`, 'Start økta')}</div></section>` : `<section class="neste">${Fig.svg('gatur', 0, 'lev')}<div><h2>Alle øktene er gjort</h2><p>Bra jobba. Nå trenger kroppen hvile, og det er da den blir sterkere.</p></div></section>`}
    <section><h2>Øktene denne uka</h2>${ks.map(k => { const g = gjort(w, k); return `<button class="okt" data-do="${g ? 'logg:' + g.id : `se:${k}:${w}`}">${Fig.svg(FIGUR[k])}<span><b>${NAVN[k]}</b><span class="dus">${g ? 'Gjort ' + fin(g.dato) : 'Ca. ' + varighet(k, p) + ' min'}</span></span>${hake(g)}</button>`; }).join('')}</section>
    ${framtid || før ? '' : bekken(p)}${brusKort(w)}${bonusKort(w, p)}${vaneKort(w, p)}${framKort()}${trengerMål ? `<div class="varsel stabel" style="margin:0"><h3>${siste ? 'Tid for en ny måling' : 'Ta startmålingene'}</h3><p>${siste ? 'Forrige var ' + fin(siste, { day: 'numeric', month: 'long' }) + '.' : 'Da ser du framgangen fra første stund. Fyll bare ut det du har lyst til.'}</p>${kn('tab:maal', 'Gå til resultater', 'lys')}</div>` : ''}
    <p class="dus" id="status">${statusTekst()}</p></div>`;
  }
  // Bekkenbunn er frivillig. Hun får spørsmålet én gang, og kan endre svaret under Plan.
  function bekken(p) {
    const v = innst().bekken;
    if (v == null) return `<section class="varsel stabel" style="margin:0"><div><h2>Vil du ha med bekkenbunnen?</h2><p style="margin-top:4px">Anbefales for kvinner i alle aldre, og er ekstra nyttig etter 40, når musklene gradvis blir svakere. Det hjelper mot lekkasje når du hoster eller hopper, og noen får mer glede av sex. Du starter med tre minutter om dagen. Det er helt frivillig.</p></div>${kn('bekken:ja', 'Ja, ta den med')}${kn('bekken:nei', 'Nei takk', 'lys')}</section>`;
    if (!v) return '';
    const ex = lagSteg('P', p)[0].ex, mål = KNIPMAAL[fase(p)], n = D.bb[idag()] || 0, ja = n >= mål, m = mandag(idag()), ds = [0, 1, 2, 3, 4, 5, 6].map(i => pluss(m, i));
    return `<section class="varsel stabel" style="margin:0"><div><h2>Bekkenbunn: ${Math.min(n, mål)} av ${mål} i dag</h2><p class="dus">${ds.filter(d => D.bb[d]).length} av 7 dager denne uka. ${ja ? 'Ferdig for i dag.' : 'Pip og vibrasjon sier når du skal knipe og slippe.'}</p></div>${ja ? '' : kn(`start:P:${p}`, `Start, omtrent ${Math.round(lagSteg('P', p)[0].del.reduce((a, d) => a + d.sek, 0) / 60)} minutter`)}<button class="lenke" data-do="ov:${ex}">Slik gjør du det</button></section>`;
  }
  const innhold = (k, p) => k === 'G' ? gaTekst(p) : k === 'H' ? 'En kort og rolig økt for hele kroppen.' : k === 'A' ? 'Bein, sete, rygg, bryst og mage, og litt jevn roing til slutt.' : 'Lår, hofter, rygg og mage, og korte drag på romaskina til slutt.';

  const om = () => ({ mal: [], hinder: [], plager: [], dager: [], hvorfor: '', belonning: '', plagg: '', brusmal: 'helg', ...(D.innst.om || {}) });
  const TIPS = { 'Lite tid': 'Har du dårlig tid i dag, gjør du bare de første rundene. Litt trening teller også.', 'Sliten etter jobb': 'Er du sliten, si til deg selv at du bare skal ta oppvarmingen. Ofte kommer resten av seg selv.', 'Mister motivasjonen': 'Du trenger ikke ha lyst. Ta på treningsklærne først, så har du allerede begynt.', 'Kjeder meg': 'Finn en spilleliste, podkast eller serie du bare har lov til å bruke når du trener.', 'Synes det er vanskelig': 'Se på tegningen og ta én runde om gangen. Lett vekt og rolig tempo er helt riktig.', 'Lyst på søtt': 'Kommer søtsuget, drikk et glass vann og vent ti minutter. Vil du fortsatt ha noe, så kos deg med litt.' };
  const MALT = { 'Mer overskudd': 'Hver økt gir deg litt mer overskudd å gå på resten av uka.', 'Bli sterkere': 'Du blir ofte sterkere allerede de første ukene, også før det synes.', 'Gå ned i vekt': 'Rolig nedgang varer lengst. En halv kilo i uka er et godt tempo.', 'Fastere kropp': 'Lår, sete, mage og rygg får trening i hjemmeøktene dine.', 'Sove bedre': 'Mange sover bedre når de er i jevn aktivitet.', 'Bedre selvtillit': 'Du gjør det du har bestemt deg for. Det bygger selvtillit, én økt om gangen.', 'Klær som sitter bedre': 'Livvidden endrer seg ofte før vekta. Prøv plagget ditt igjen om noen uker.', 'Bedre helse': 'Hjertet og lungene har godt av hver eneste tur.' };
  // Velger én personlig melding ut fra det hun har fortalt og loggført.
  function melding() {
    const o = om(), L = logger(), i = idag(), n = L.length ? dager(L[0].dato, i) : null, w = Math.max(1, ukeNå()), igjen = okter(pw(w)).filter(k => !gjort(w, k)).length, nr = dager('2026-01-01', i);
    if (n != null && n >= 6) return ['Fint å se deg igjen', 'En pause ødelegger ingenting. Ta en kort økt i dag, så er du i gang igjen.'];
    if (n === 0) return ['Du har trent i dag', o.hvorfor ? `Du skrev at du gjør dette fordi: «${esc(o.hvorfor)}». I dag kom du et steg nærmere.` : 'Det du gjorde i dag, teller. Nyt resten av dagen.'];
    if (ukeNå() >= 1 && igjen && o.dager.includes(dato(i).getDay())) return ['I dag er det treningsdag', o.hinder.length ? TIPS[o.hinder[nr % o.hinder.length]] : 'Du valgte denne dagen selv. Økta ligger klar under.'];
    const v = [];
    if (o.hvorfor) v.push(['Derfor gjør du dette', `«${esc(o.hvorfor)}»`]);
    framgang().slice(0, 4).forEach(t => v.push(['Se hva du har fått til', t + '.']));
    o.mal.forEach(m => MALT[m] && v.push([m, MALT[m]])); o.hinder.forEach(h => TIPS[h] && v.push(['Et lite tips', TIPS[h]]));
    if (o.brusmal === 'helg') v.push(hverdag(i) ? ['Brusen venter til helga', D.brus[i] ? 'I dag har du klart det. Godt gjort!' : 'Finn fram noe kaldt med bobler i stedet, som vann med kullsyre og sitron.'] : ['Det er helg', 'I dag kan du ta en brus og nyte den. Den smaker best når den er spesiell.']);
    if (o.belonning) v.push(['Noe å glede seg til', `Belønningen din etter fire hele uker: ${esc(o.belonning)}.`]);
    if (o.plagg && L.length > 5) v.push(['Prøv plagget ditt', `Hvordan sitter ${esc(o.plagg)} nå?`]);
    if (w >= 9 && historikk('roing').length >= 5) v.push(['Kjenner du det i ryggen?', 'Rygg og skuldre har fått mye trening nå. Mange merker at det er lettere å stå rakt og puste dypt.']);
    if (w >= 13 && historikk('roing').length >= 8) v.push(['Se deg i speilet', 'Senk skuldrene, løft brystet og se rett fram. Den styrken har du bygd selv.']);
    return v.length ? v[nr % v.length] : null;
  }
  const meldKort = () => { const m = melding(); return !D.innst.om ? `<section class="varsel stabel" style="margin:0"><h3>La appen bli bedre kjent med deg</h3><p>Da kan den gi deg råd og oppmuntring som passer deg.</p>${kn('omdeg', 'Fortell litt om deg', 'lys')}</section>` : m ? `<section class="varsel"><h3>${m[0]}</h3><p style="margin-top:4px">${m[1]}</p></section>` : ''; };
  const VONDT = { 'Knær': [['kneboy', 'stolkneboy', 'utfall', 'stegopp', 'benvippe'], 'Du har fortalt at du kan få vondt i knærne. Gå bare så dypt at det kjennes greit, eller hopp over øvelsen.'], 'Rygg': [['roing', 'kneboy', 'romaskin', 'hoftehev', 'planke', 'kneplanke', 'fuglehund', 'armloft'], 'Du har fortalt at du kan få vondt i ryggen. Hold ryggen rett, bruk lett vekt, og stopp hvis det gjør vondt.'], 'Skuldre': [['bryst', 'pecdec', 'nedtrekk', 'planke', 'kneplanke', 'sideplanke', 'roing', 'armloft', 'vegg', 'apner'], 'Du har fortalt at du kan få vondt i skuldrene. Bruk lett vekt og kortere bevegelse, og stopp hvis det gjør vondt.'] };
  const vondt = x => om().plager.filter(p => VONDT[p]?.[0].includes(x)).map(p => `<p class="varsel">${VONDT[p][1]}</p>`).join('');

  // ---------- Brus bare i helga ----------
  const hverdag = d => { const u = dato(d).getDay(); return u > 0 && u < 6; };
  const brusUker = () => { const u = {}; for (const d in D.brus) if (hverdag(d)) { const m = mandag(d); u[m] = (u[m] || 0) + 1; } return Object.values(u).filter(n => n === 5).length; };
  const brusDager = () => Object.keys(D.brus).filter(hverdag).length;
  function brusKort(w) {
    const m = ukeMan(w), nå = idag(), helg = om().brusmal === 'helg', ds = [0, 1, 2, 3, 4, 5, 6].map(i => pluss(m, i)).filter(hverdag), n = ds.filter(d => D.brus[d]).length;
    return `<section class="varsel stabel" style="margin:0"><div><h2>${helg ? 'Brus bare i helga' : 'Mindre brus på hverdager'}</h2><p class="dus">${helg ? 'Mandag til fredag er brusfrie. Lørdag og søndag kan du kose deg med god samvittighet.' : 'Trykk på hverdagene du drakk mindre brus enn du pleide.'}</p></div>
      <div class="dagr" style="grid-template-columns:repeat(5,minmax(0,1fr))">${ds.map(d => `<button data-do="brus:${d}" aria-pressed="${!!D.brus[d]}" ${d > nå ? 'disabled' : ''}>${UD[dato(d).getDay()]}</button>`).join('')}</div>
      <p>${n === 5 ? '<b>Fem av fem. Så sterkt!</b>' : n ? `<b>${n} av 5 hverdager.</b> ${n > 2 ? 'Nå er du godt i gang.' : 'Hver dag teller.'}` : 'Trykk på dagen når du har klart den.'}</p>${w <= 2 && helg ? '<p class="dus">Er du vant til mye cola, kan du få litt hodepine de første dagene. Det går vanligvis over av seg selv.</p>' : ''}</section>`;
  }
  const bonusKort = (w, p) => { const ja = !!D.bonus['u' + w]; return `<section class="varsel stabel" style="margin:0"><div><h2>Ukas utfordring</h2><p><b>${BONUS[p - 1]}</b></p><p class="dus">Frivillig, for deg som vil litt mer denne uka.</p></div><button class="kn ${ja ? '' : 'lys'}" style="${ja ? '' : 'background:var(--bg)'}" data-do="bonus:${w}" aria-pressed="${ja}" ${ukeMan(w) > idag() ? 'disabled' : ''}>${ja ? 'Klart!' : 'Jeg klarte den'}</button></section>`; };

  function vaneKort(w, p) {
    const v = VANER[vaneI(w)], m = ukeMan(w), nå = idag();
    return `<section class="varsel stabel" style="margin:0"><div><h2>Ukas vane</h2><p><b>${v[0]}</b></p><p class="dus">${v[1]}</p></div><div class="dagr">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = pluss(m, i), n = UD[dato(d).getDay()]; return `<button data-do="vane:${d}" aria-pressed="${!!D.vane[d]}" ${d > nå ? 'disabled' : ''}>${n}</button>`; }).join('')}</div><p class="dus">Trykk på dagene du fikk det til. Noen få dager er også bra.</p></section>`;
  }
  // Framgang som vises tidlig: vekt på apparatet, roing og turer, ikke bare kroppsvekt.
  function framgang() {
    const ut = [], eldst = logger().reverse();
    for (const x in OV) if (OV[x].pl) { const h = eldst.filter(l => l.ov?.[x]?.pl?.length).map(l => Math.max(...l.ov[x].pl)); if (h.length > 1 && h[h.length - 1] > h[0]) ut.push([h[h.length - 1] / h[0], `${OV[x].n}: fra ${h[0]} til ${h[h.length - 1]} plater`]); }
    const g = eldst.filter(l => l.km); if (g.length > 1) { const a = Number(g[0].km), b = Math.max(...g.map(l => Number(l.km))); if (b > a) ut.push([b / a, `Lengste tur: fra ${komma(a)} til ${komma(b)} km`]); }
    for (const [k, t] of [['energi', 'Mer overskudd'], ['sovn', 'Bedre søvn'], ['humor', 'Bedre humør']]) { const s = start0(k); if (s && s.b > s.a) ut.push([3, `${t}: fra ${s.a} til ${s.b} av 5`]); }
    if (brusDager() >= 3) ut.push([3.5, om().brusmal === 'helg' ? `${brusDager()} brusfrie hverdager` : `${brusDager()} hverdager med mindre brus`]);
    const br = start0('brus'); if (br && br.b < br.a) ut.push([3, `${komma(Math.round((br.a - br.b) * 10) / 10)} færre halvlitere brus i uka. Det er rundt ${Math.round((br.a - br.b) * 2.2)} liter mindre i måneden`]);
    const go = start0('godt'); if (go && go.b < go.a) ut.push([2, `Dager med godteri: fra ${komma(go.a)} til ${komma(go.b)} i uka`]);
    const st = start0('stol'); if (st && st.b > st.a) ut.push([st.b / Math.max(1, st.a) + 1, `Opp fra stol på 30 sekunder: fra ${st.a} til ${st.b}`]);
    const M = målinger(); for (const [k, n] of [['midje', 'Livvidde'], ['hofte', 'Hofter'], ['laar', 'Lår']]) { const q = M.filter(m => m[k] != null); if (q.length > 1 && q[q.length - 1][k] < q[0][k]) ut.push([2, `${n}: ${komma(Math.round((q[0][k] - q[q.length - 1][k]) * 10) / 10)} cm mindre`]); }
    return ut.sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  const fraTil = M => { const r = VM().map(([k, v]) => [v, M.filter(m => m[k] != null)]).filter(x => x[1].length > 1); return r.length ? `<section><h2>Fra start til nå</h2><p class="dus">Fra ${fin(M[0].dato, { day: 'numeric', month: 'long' })} til ${fin(M[M.length - 1].dato, { day: 'numeric', month: 'long' })}</p>${r.map(([v, a]) => { const k = Object.keys(MET).find(q => MET[q] === v); return `<div class="linje rad"><span class="voks">${v[0]}</span><b>${komma(a[0][k])} → ${komma(a[a.length - 1][k])} ${v[1]}</b></div>`; }).join('')}</section>` : ''; };
  const humør = () => { const L = logger().filter(l => l.etter), g = L.filter(l => l.etter !== 'Sliten').length; return L.length > 1 && g ? `<p class="varsel">Etter <b>${g} av ${L.length}</b> økter hadde du det bra eller hadde mer energi enn før.</p>` : ''; };
  const framKort = () => { const f = framgang().slice(0, 3), n = merker().find(m => !m[2]); return `<section><h2>Dette har du fått til</h2>${f.length ? f.map(x => `<div class="linje">${x}</div>`).join('') : '<p class="dus">Her ser du framgangen din etter de første øktene.</p>'}${n ? `<p style="margin-top:10px"><b>Neste merke:</b> ${n[0]}. ${n[1]}.</p>` : ''}</section>`; };
  function merker() {
    const L = logger(), n = L.length, sum = k => L.reduce((a, l) => a + (Number(l[k]) || 0), 0), M = målinger();
    const ned = k => { const q = M.filter(m => m[k] != null); return q.length > 1 ? Math.max(...q.map(m => q[0][k] - m[k])) : 0; }, v0 = M.find(m => m.vekt)?.vekt;
    let hele = 0; for (let w = 1; w <= Math.max(1, ukeNå()); w++) if (okter(pw(w)).every(k => gjort(w, k))) hele++;
    const a = [['I gang', 'Gjør din første økt', n >= 1], ['Hel uke', 'Gjør alle øktene i en uke', hele >= 1], ['God vane', 'Klar ukas vane sju dager til sammen', Object.keys(D.vane).length >= 7], ['Brusfri uke', 'Klar alle fem hverdagene', brusUker() >= 1], ['Fem økter', 'Gjør fem økter', n >= 5], ['Tre utfordringer', 'Klar ukas utfordring tre ganger', Object.keys(D.bonus).length >= 3], ['Brusfri måned', 'Klar hverdagene i fire uker', brusUker() >= 4], ['Sterkere', 'Øk vekta på en øvelse', framgang().some(x => /plater/.test(x))], ['To centimeter', 'To centimeter mindre rundt livet', ned('midje') >= 2], ['Mer overskudd', 'Merk at du har mer energi enn da du startet', (() => { const s = start0('energi'); return !!s && s.b > s.a; })()], ['Halvert brus', 'Drikk halvparten så mye brus som ved start', (() => { const s = start0('brus'); return !!s && s.a > 0 && s.b <= s.a / 2; })()], ['Fire hele uker', 'Gjør alle øktene i fire uker', hele >= 4], ['25 kilometer', 'Gå 25 km til sammen', sum('km') >= 25], ['20 økter', 'Gjør 20 økter', n >= 20], ['20 000 meter', 'Ro 20 000 meter til sammen', sum('m') >= 20000], ['Fem centimeter', 'Fem centimeter mindre rundt livet', ned('midje') >= 5], ['Halvveis', 'Gjør 35 økter', n >= 35], ['Hele planen', 'Gjør 70 økter', n >= 70]];
    if (innst().vekt && innst().maalvekt && v0) a.splice(12, 0, ['Første delmål', `${komma(Math.round(v0 * .5) / 10)} kg ned`, ned('vekt') >= Math.round(v0 * .5) / 10]);
    return a;
  }

  function seØkt() {
    const { k, w } = detalj, p = pw(w), st = lagSteg(k, p, false, innst().bytte), ex = [...new Set(st.map(s => s.ex))].filter(x => k === 'G' || x !== 'romaskin');
    const kan = w <= Math.max(1, ukeNå()), siste = st[st.length - 1];
    const deler = s => { const h = s.del.filter(d => d.hardt); return `${h.length > 1 ? h.length + ' × ' : ''}${komma(h[0].sek / 60)} minutter ${s.ex === 'gatur' ? 'raskt' : k === 'B' ? 'raskere, med pauser' : 'jevnt'}`; };
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${NAVN[k]}</h1><p>Uke ${w}. Omtrent ${varighet(k, p)} minutter.</p></div><div class="stabel">
      <p>${innhold(k, p)}</p>
      ${kan ? kn(`start:${k}:${w}`, 'Start økta') + (k === 'A' || k === 'B' ? kn(`kort:${k}:${w}`, `Kort versjon, ca. ${varighet(k, p, true)} minutter`, 'lys') : '') + kn(`manuell:${k}:${w}`, 'Jeg har alt gjort den', 'lys') : '<p class="varsel">Denne økta kommer senere i planen.</p>'}
      <section><h2>Dette skal du gjøre</h2>${st[0].opp ? `<div class="linje"><b>Oppvarming</b><br>5 minutter rolig på romaskina</div>` : ''}
      ${ex.map(x => `<button class="okt" data-do="ov:${x}">${Fig.svg(x)}<span><b>${OV[x].n}</b><span class="dus">${OV[x].kond ? deler(siste) : doseTekst(x, p)}</span></span><span></span></button>`).join('')}
      ${k !== 'G' ? `<div class="linje"><b>Avslutning på romaskina</b><br>${deler(siste)}</div>` : ''}</section></div>`;
  }

  function ovelser() {
    const g = [['Multigymmet', x => /^Multigym/.test(OV[x].sted)], ['Hjemme uten apparat', x => /^(Matte|Stødig|Trapp|Vegg|Dør)/.test(OV[x].sted)], ['Kondisjon', x => OV[x].kond], ['Bekkenbunn', x => OV[x].bb]];
    return `<div class="topp"><h1>Øvelser</h1><p>Trykk på en øvelse for å se bevegelsen. Oransje viser hvor det skal ta mest.</p></div><div class="stabel">${g.map(([t, f]) => `<section><h2>${t}</h2>${Object.keys(OV).filter(f).map(x => `<button class="okt" data-do="ov:${x}">${Fig.svg(x)}<span><b>${OV[x].n}</b><span class="dus">${OV[x].m}</span></span><span></span></button>`).join('')}</section>`).join('')}</div>`;
  }
  const beskriv = x => `<ol>${OV[x].g.map(s => `<li>${s}</li>`).join('')}</ol><h3>Pass på</h3><ul>${OV[x].f.map(s => `<li>${s}</li>`).join('')}</ul>${OV[x].kond || OV[x].tid ? '' : '<p>Pust ut når du løfter eller presser, og inn på vei tilbake.</p>'}`;
  function ovelse() {
    const x = detalj.ov, h = historikk(x).slice(0, 8);
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${OV[x].n}</h1><p>${OV[x].sted}</p></div><div class="scene">${Fig.svg(x, 0, 'lev')}</div>
    <div class="stabel"><p><b>Trener:</b> ${OV[x].m}</p><h2>Slik gjør du det</h2>${beskriv(x)}
    ${h.length ? `<section><h2>Dine siste runder</h2>${h.map(l => `<div class="linje rad"><span class="voks">${fin(l.dato, { day: 'numeric', month: 'long' })}</span><b>${l.pl?.length ? plt(Math.max(...l.pl)) + ', ' : ''}${l.r.join(', ')}${OV[x].tid ? ' sek' : ''}</b></div>`).join('')}</section>` : ''}</div>`;
  }

  function logg() {
    const L = logger(), nå = ukeNå(), min = L.reduce((a, l) => a + (l.min || 0), 0), km = L.reduce((a, l) => a + (l.km || 0), 0);
    let pr = ''; for (let r = 0; r < 3; r++) for (let w = 1; w <= 24; w++) pr += `<i class="${!okter(w)[r] ? 'tom' : gjort(w, okter(w)[r]) ? 'ja' : ''} ${w === nå ? 'na' : ''}"></i>`;
    const plan = new Set(L.filter(l => l.uke <= 24).map(l => l.uke + l.key)).size;
    return `<div class="topp"><h1>${plan} av ${ANTALL} økter gjort</h1><p>Hver kolonne er en uke. Fylte prikker er bekreftede økter.</p></div><div class="stabel"><div class="prikker" role="img" aria-label="${plan} av ${ANTALL} økter er gjort">${pr}</div>
    <div class="tre"><div><span class="tall">${L.length}</span>økter</div><div><span class="tall">${komma(Math.round(min / 6) / 10)}</span>timer</div><div><span class="tall">${komma(Math.round(km * 10) / 10)}</span>km gått</div></div>
    <section><h2>Alle økter</h2>${L.length ? L.map(l => `<button class="okt" data-do="logg:${esc(l.id)}">${Fig.svg(FIGUR[l.key] || 'gatur')}<span><b>${NAVN[l.key] || 'Økt'}${l.kort ? ', kort' : ''}</b><span class="dus">${fin(l.dato)}. ${Number(l.min) || 0} min${l.km ? ', ' + komma(Number(l.km)) + ' km' : ''}${l.m ? ', ' + Number(l.m) + ' m roing' : ''}</span></span><span></span></button>`).join('') : '<p class="dus">Her kommer øktene når du har bekreftet dem. Start den første fra Hjem.</p>'}</section></div>`;
  }
  function loggDetalj() {
    const l = D.log[detalj.logg]; if (!l) { detalj = null; return logg(); }
    return `<div class="topp"><button class="lenke" style="color:#fff" data-do="tilbake">Tilbake</button><h1>${NAVN[l.key]}</h1><p>${fin(l.dato)}, uke ${Number(l.uke)}</p></div><div class="stabel">
    <div class="tre"><div><span class="tall">${Number(l.min) || 0}</span>minutter</div>${l.km ? `<div><span class="tall">${komma(Number(l.km))}</span>km</div>` : ''}${l.m ? `<div><span class="tall">${Number(l.m)}</span>meter rodd</div>` : ''}</div>
    ${l.folt ? `<p>Økta føltes: <b>${esc(l.folt)}</b>${l.etter ? `<br>Etterpå: <b>${esc(l.etter)}</b>` : ''}</p>` : ''}${l.notat ? `<p class="varsel">${esc(l.notat)}</p>` : ''}
    <section>${Object.entries(l.ov || {}).filter(([x]) => OV[x]).map(([x, v]) => `<div class="linje rad"><span class="voks">${OV[x].n}</span><b>${v.pl?.length ? plt(Math.max(...v.pl)) + ', ' : ''}${v.r.join(', ')}${OV[x].tid ? ' sek' : ''}</b></div>`).join('')}</section>
    ${kn('endre:' + detalj.logg, 'Endre', 'lys')}${kn('slett:log:' + detalj.logg, 'Slett økta', 'lys')}</div>`;
  }

  const MET = { energi: ['Overskudd', 'av 5'], sovn: ['Søvn', 'av 5'], humor: ['Humør', 'av 5'], midje: ['Livvidde', 'cm'], hofte: ['Hofter', 'cm'], laar: ['Lår', 'cm'], vekt: ['Vekt', 'kg'], brus: ['Brus i uka', 'halvlitere'], godt: ['Dager med godteri', 'i uka'], stol: ['Opp fra stol', 'på 30 sek'], ro: ['Roing 5 min', 'm'] };
  const SKALA = ['energi', 'sovn', 'humor'];
  const verdi = v => /^\s*0+([.,]0+)?\s*$/.test(String(v ?? '')) ? 0 : tall(v);
  // Første og siste verdi av en måling
  const start0 = k => { const q = målinger().filter(m => m[k] != null); return q.length > 1 ? { a: Number(q[0][k]), b: Number(q[q.length - 1][k]) } : null; };
  const VM = () => Object.entries(MET).filter(([k]) => k !== 'vekt' || innst().vekt);
  const målinger = () => Object.entries(D.maal).map(([id, m]) => ({ id, ...m })).sort((a, b) => a.dato < b.dato ? -1 : 1);
  const skalaer = (o, d) => `<div class="stabel" style="margin:0;grid-column:1/-1">${SKALA.map(k => `<div><b>${{ energi: 'Hvor mye overskudd har du?', sovn: 'Hvor godt sover du?', humor: 'Hvordan er humøret?' }[k]}</b><div class="fem">${(k === 'energi' ? ['Svært lite', 'Lite', 'Middels', 'Mye', 'Veldig mye'] : ['Svært dårlig', 'Dårlig', 'Middels', 'Bra', 'Veldig bra']).map((a, i) => `<button data-do="${d}:${k}:${i + 1}" aria-pressed="${String(o[k]) === String(i + 1)}">${a}</button>`).join('')}</div></div>`).join('')}</div>`;
  function maal() {
    const M = målinger(), f = M[0], s = M[M.length - 1], neste = s ? pluss(s.dato, 14) : null;
    const endr = k => { const a = M.filter(m => m[k] != null); return a.length > 1 ? Math.round((a[a.length - 1][k] - a[0][k]) * 10) / 10 : null; };
    const dv = endr('vekt'), dm = endr('midje'), pm = n => (n > 0 ? '+' : n < 0 ? '−' : '') + komma(Math.abs(n));
    return `<div class="topp"><h1>${dm != null && dm < 0 ? `${komma(-dm)} cm mindre rundt livet` : 'Resultatene dine'}</h1><p>${dv != null && innst().vekt ? `Vekt ${pm(dv)} kg. ` : ''}${neste ? 'Neste måling: ' + fin(neste, { day: 'numeric', month: 'long' }) + '.' : 'Mål deg annenhver uke, helst om morgenen før frokost.'}</p></div><div class="stabel">
    ${framKort()}${fraTil(M)}${humør()}<section><h2>Merker</h2><div class="merker" style="margin-top:10px">${merker().map(m => `<div class="${m[2] ? 'ja' : ''}"><b>${m[0]}</b>${m[2] ? 'Klart!' : m[1]}</div>`).join('')}</div></section>
    <section class="stabel" style="margin:0"><h2>Utviklingen din</h2><div class="chips">${VM().map(([k, v]) => `<button data-do="met:${k}" aria-pressed="${k === metrikk}">${v[0]}</button>`).join('')}</div><svg id="graf" role="img" aria-label="Graf over ${MET[metrikk][0].toLowerCase()}"></svg>${metrikk === 'vekt' && innst().maalvekt ? '<p class="dus">Stiplet linje viser en halv kilo i uka ned til målet ditt.</p>' : ''}${forFort() ? '<p class="varsel">Du går ned mer enn en kilo i uka. Spis litt mer, særlig protein, så du ikke mister muskler og overskudd. Snakk med fastlegen hvis det fortsetter.</p>' : ''}<p class="dus">Vekta svinger fra dag til dag. Livvidden, klærne og platene du løfter sier ofte mer de første ukene.</p></section>
    <section class="stabel" style="margin:0"><h2>${måling.id ? 'Endre måling' : 'Ny måling'}</h2><div class="felter"><label style="grid-column:1/-1">Dato<input type="date" id="m-dato" value="${måling.dato || idag()}"></label>
    ${skalaer(måling, 'skala')}${VM().filter(([k]) => !SKALA.includes(k)).map(([k, v]) => `<label>${v[0]} (${v[1]})<input id="m-${k}" inputmode="decimal" autocomplete="off" value="${esc(måling[k] ?? '')}"></label>`).join('')}</div>
    <details><summary>Hvor skal jeg måle?</summary><ul><li>Opp fra stol: hvor mange ganger du reiser deg helt opp fra en stol på 30 sekunder, med armene i kryss.</li><li>Livvidde: rundt magen i navlehøyde, etter at du har pustet rolig ut.</li><li>Hofter: rundt det bredeste på setet, med føttene samlet.</li><li>Lår: midt mellom hofte og kne.</li><li>Roing: så langt du kommer på 5 minutter på nivå 3. Ta det i rolig tempo den første gangen.</li></ul><p>Fyll gjerne ut mye, men du bestemmer selv. Bruk samme side av kroppen hver gang.</p></details>
    <p id="m-feil" role="alert" style="color:var(--korT)"></p>${kn('lagremaal', 'Lagre målingen')}${måling.id ? kn('avbrytmaal', 'Avbryt', 'lys') : ''}</section>
    ${M.length ? `<section><h2>Tidligere målinger</h2>${[...M].reverse().map(m => `<div class="linje"><div class="rad"><b class="voks">${fin(m.dato, { day: 'numeric', month: 'long', year: 'numeric' })}</b><button class="lenke" data-do="endremaal:${esc(m.id)}">Endre</button><button class="lenke" data-do="slett:maal:${esc(m.id)}">Slett</button></div><p>${VM().filter(([k]) => m[k] != null).map(([k, v]) => `${v[0]} ${komma(Number(m[k]))} ${v[1]}`).join(', ')}</p></div>`).join('')}</section>` : ''}</div>`;
  }
  const forFort = () => { if (!innst().vekt) return false; const q = målinger().filter(m => m.vekt), s = q[q.length - 1]; if (!s) return false; const f = [...q].reverse().find(m => dager(m.dato, s.dato) >= 21); return !!f && (f.vekt - s.vekt) / dager(f.dato, s.dato) * 7 > 1; };
  function tegnGraf() {
    const el = $('graf'); if (!el) return;
    const W = el.clientWidth || 340, H = 230, v = metrikk === 'vekt', pts = målinger().filter(m => m[metrikk] != null).map(m => [m.dato, Number(m[metrikk])]);
    if (!pts.length) { el.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--dus)" font-size="16">Grafen kommer etter første måling</text>`; return; }
    const mv = innst().maalvekt, mål = v && mv && mv < pts[0][1] ? [[pts[0][0], pts[0][1]], [pluss(pts[0][0], Math.round((pts[0][1] - mv) * 14)), mv]] : [], alle = [...pts, ...mål];
    let x0 = alle.map(p => p[0]).sort()[0], x1 = alle.map(p => p[0]).sort().pop(); if (x0 === x1) x1 = pluss(x0, 28);
    let lo = Math.min(...alle.map(p => p[1])), hi = Math.max(...alle.map(p => p[1])); const luft = Math.max((hi - lo) * .15, 1); lo = Math.max(0, lo - luft); hi += luft;
    const X = d => 44 + dager(x0, d) / dager(x0, x1) * (W - 70), Y = n => 16 + (hi - n) / (hi - lo) * (H - 50), sti = a => a.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
    let g = ''; for (let i = 0; i < 4; i++) { const n = lo + (hi - lo) * i / 3; g += `<line x1="44" x2="${W - 10}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--strek)"/><text x="38" y="${Y(n) + 5}" text-anchor="end" font-size="14" fill="var(--dus)">${hi - lo < 9 ? komma(Math.round(n * 10) / 10) : Math.round(n)}</text>`; }
    const u = pts[pts.length - 1];
    el.innerHTML = g + `<text x="44" y="${H - 6}" font-size="14" fill="var(--dus)">${kortD(x0)}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end" font-size="14" fill="var(--dus)">${kortD(x1)}</text>`
      + (mål.length ? `<path d="${sti(mål)}" fill="none" stroke="var(--sjo2)" stroke-width="2" stroke-dasharray="6 6"/>` : '') + `<path d="${sti(pts)}" fill="none" stroke="var(--korT)" stroke-width="4" stroke-linejoin="round"/>` + pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="var(--korT)"/>`).join('')
      + (u ? `<text x="${Math.min(X(u[0]) + 10, W - 46)}" y="${Math.max(16, Y(u[1]) - 12)}" font-size="17" font-weight="600" fill="var(--ink)">${komma(u[1])}</text>` : '');
  }

  function plan() {
    const i = innst(), nå = ukeNå(), slutt = pluss(i.start, 167);
    return `<div class="topp"><h1>Planen din</h1><p>Fra ${fin(i.start, { day: 'numeric', month: 'long' })} til ${fin(slutt, { day: 'numeric', month: 'long', year: 'numeric' })}. Målet er mer overskudd, mer styrke og en kropp du trives i.</p></div><div class="stabel">
    <section>${FASER.map(([a, b, n, t]) => `<div class="linje"><h3>${n}${nå >= a && nå <= b ? ' (nå)' : ''}</h3><p class="dus">Uke ${a}–${b}, ${kortD(ukeMan(a))}–${kortD(pluss(ukeMan(b), 6))}</p><p>${t}</p></div>`).join('')}<p style="margin-top:12px">Uke 8, 12, 16 og 20 er lette uker. Appen gir deg da færre runder og lettere vekt.</p></section>
    <section><details><summary>Når øker jeg vekta?</summary><p>Når du klarer det høyeste antallet repetisjoner i alle runder to økter på rad, foreslår appen én plate mer. Du bestemmer selv.</p></details>
    <details><summary>Når merker jeg resultater?</summary><ul><li><b>Uke 1–2:</b> Mange sover bedre og har mer overskudd etter øktene.</li><li><b>Uke 3–4:</b> Du løfter mer og blir mindre andpusten.</li><li><b>Uke 5–8:</b> Klærne sitter ofte annerledes, og livvidden går gjerne ned.</li><li><b>Etter 3 måneder:</b> Både du og andre ser forskjell.</li></ul><p>Alle er forskjellige, så bruk dette som en pekepinn.</p></details>
    <details><summary>Mat, brus og godteri</summary><ul><li>Du trenger ikke telle kalorier. Hold på helgebrusen, og ta ellers én vane om gangen.</li><li>Brus hører til helga. På hverdager drikker du vann, gjerne med kullsyre, sitron eller bær. Dette er det enkleste enkeltgrepet du kan ta.</li><li>Spis vanlige måltider med protein og grønnsaker. Ikke hopp over måltider for å gå fortere ned.</li><li>En halv kilo i uka er et godt tempo. Noen uker står vekta stille, og det er helt normalt.</li><li>En dag som ikke gikk etter planen, ødelegger ingenting. Fortsett ved neste måltid.</li></ul></details>
    <details><summary>Kan jeg velge hvor fettet forsvinner?</summary><p>Nei, det bestemmer kroppen selv. Men du kan velge hvor du bygger muskler. Planen trener lår, sete, mage, rygg og bryst, så kroppen blir fastere etter hvert som du går ned.</p><p>Bryst består mye av fett og kan bli litt mindre når du går ned i vekt. Brystøvelsene styrker muskelen under. Bruk en sports-BH som sitter godt.</p></details>
    ${nå >= 9 ? '<details><summary>Hva gjør en sterk rygg for deg?</summary><p>Planen har med vilje mer trekk enn skyv. Musklene mellom skulderbladene hjelper deg å holde skuldrene tilbake og brystet åpent. Da blir det lettere å stå og sitte rakt, og mange kjenner seg tryggere av det.</p></details>' : ''}
    <details><summary>Trening etter 40</summary><ul><li>Fra 40-årene mister kroppen litt muskler hvert år. Derfor har planen to styrkeøkter i uka, slik Helsedirektoratet anbefaler for voksne.</li><li>Rådet er også minst 150 minutter aktivitet i uka der du blir litt andpusten. Planen bygger deg gradvis opp, og hverdagsturene teller med.</li><li>Bekkenbunnen trenes med 8–12 knip på 6–8 sekunder, tre ganger om dagen i omtrent et halvt år. Appen trapper deg opp dit hvis du velger å ha den med. Etterpå holder det med én til to dager i uka.</li><li>Hetetokter, dårlig søvn, humørsvingninger eller tørrhet i underlivet kan komme av overgangsalderen. Det finnes god hjelp, så snakk med fastlegen.</li></ul></details>
    <details><summary>Når passer det å trene?</summary><p>Velg faste dager, og ha minst én dag mellom hjemmeøktene. Morgen eller kveld spiller ingen rolle. Har du lite tid, tar du kortversjonen. En kort økt er mye bedre enn ingen.</p></details>
    <details><summary>Sikkerhet</summary><ul><li><b>Stopp og ring 113</b> ved brystsmerter eller trykk i brystet, uvanlig tung pust, eller hvis du besvimer.</li><li>Er det lenge siden du har trent, er det lurt å ta en prat med fastlegen først. Gjør det alltid hvis du er gravid, eller har hjertesykdom, høyt blodtrykk, diabetes, bruker faste medisiner, eller får ubehag i brystet når du anstrenger deg.</li><li>Stølhet i 1–3 dager er normalt. Skarp smerte i et ledd er ikke det.</li><li>Sjekk at vaierne ligger i sporet på alle trinsene før du starter.</li><li>Legg aldri ekstra vekt på vektmagasinet, og la ikke barn bruke apparatet uten tilsyn.</li></ul></details>
    <details><summary>Vært syk eller borte?</summary><p>Etter en uke uten trening utsetter du planen én uke. Har du vært borte i to uker eller mer, utsetter du så mange uker at du starter to uker før der du slapp.</p>${kn('skyv:7', 'Utsett planen én uke', 'lys')}<button class="lenke" data-do="skyv:-7">Start planen én uke tidligere</button></details></section>
    <section class="stabel" style="margin:0"><h2>Om deg</h2><p>${om().hvorfor ? `Derfor gjør du dette: «${esc(om().hvorfor)}»` : 'Fortell appen hva som er viktig for deg.'}</p>${kn('omdeg', 'Endre det du har fortalt', 'lys')}</section>
    <section class="stabel" style="margin:0"><h2>Innstillinger</h2><label>Startdato<input type="date" id="startdato" value="${i.start}"></label><label>Målvekt i kg (valgfritt)<input id="maalvekt" inputmode="decimal" autocomplete="off" value="${i.maalvekt ? komma(i.maalvekt) : ''}"></label><p id="mv-feil" role="alert" style="color:var(--korT)"></p><div class="rad"><span class="voks">Vis vekt i appen</span><button class="kn lys liten" data-do="vekt" aria-pressed="${i.vekt}">${i.vekt ? 'På' : 'Av'}</button></div><div class="rad"><span class="voks">Bekkenbunnstrening</span><button class="kn lys liten" data-do="bekken:${i.bekken ? 'nei' : 'ja'}" aria-pressed="${!!i.bekken}">${i.bekken ? 'På' : 'Av'}</button></div><div class="rad"><span class="voks">Lyd ved pauser og intervaller</span><button class="kn lys liten" data-do="lyd" aria-pressed="${i.lyd}">${i.lyd ? 'På' : 'Av'}</button></div><p class="dus" id="status">${statusTekst()}</p>
    <details><summary>Sikkerhetskopi</summary><p>Skal du bytte telefon, kopierer du alt herfra og limer det inn på den nye.</p>${kn('kopier', 'Kopier alt', 'lys')}<label>Lim inn en kopi<textarea id="innkopi"></textarea></label>${kn('hentinn', 'Hent inn kopien', 'lys')}<p id="kopisvar" role="status"></p></details></section></div>`;
  }

  // ---------- Øktmodus ----------
  const lagreØkt = () => skriv('okt', økt);
  function start(k, w, kort) {
    const p = pw(w); vekkLyd(); holdVåken(); lukk(); detalj = null; skjema = null;
    økt = { k, w, kort: !!kort, i: 0, steg: lagSteg(k, p, kort, innst().bytte), t0: Date.now(), ov: {}, pl: {}, rep: null, m: null, km: null, pause: 0, kl: null };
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
      return topp + `<div class="stabel"><div style="text-align:center"><h2 id="delnavn">${s.del[d].n}</h2><div class="tall klokke" id="klokke">${mmss(r)}</div><p class="dus" id="deretter">${neste(s, d)}</p></div>${s.info ? `<p class="varsel">${s.info}</p>` : ''}${vondt(s.ex)}
        ${s.spor ? `<label>${s.spor === 'm' ? 'Meter på skjermen (valgfritt)' : 'Kilometer (valgfritt)'}<input id="spor" inputmode="decimal" autocomplete="off" value="${esc(økt[s.spor] ?? '')}"></label>` : ''}${hjelp}</div>
        <div class="bunn">${kn('klokke', økt.kl.fra ? 'Pause' : gått() ? 'Fortsett' : 'Start klokka', økt.kl.fra ? 'lys' : '')}${kn('ferdig', o.bb ? 'Ferdig, lagre' : økt.i + 1 === n ? 'Ferdig, gå til bekreftelse' : 'Ferdig, neste øvelse', økt.kl.fra || gått() ? '' : 'lys')}</div>`;
    }
    const f = forslag(s.ex, pw_), hviler = økt.pause > Date.now();
    const steg = (navn, verdi, id, enhet) => `<div class="steg"><button data-do="${id}:-1" aria-label="${navn}, én mindre">−</button><div><span class="tall" id="v-${id}">${verdi}</span><br>${enhet}</div><button data-do="${id}:1" aria-label="${navn}, én mer">+</button></div>`;
    const reps = s.lo === s.hi ? s.hi : `${s.lo}–${s.hi}`;
    return topp + `<div class="stabel"><div><h1>${o.n}</h1><p>Runde ${s.r} av ${s.av}. Mål: <b>${reps} ${o.tid ? 'sekunder' : 'repetisjoner'}${o.side ? (o.tid ? ' per side' : ' per bein') : ''}</b></p>${f.tekst ? `<p class="dus">${f.tekst}</p>` : ''}</div>${vondt(s.ex)}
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
      const d = iso(new Date(økt.t0)), nok = gått() >= 60; if (nok) D.bb[d] = (D.bb[d] || 0) + 1;
      skriv('data', D); økt = null; skriv('okt', null); tab = 'hjem'; vis(1); try { våken?.release(); } catch { }
      return dialog(nok ? 'Lagret' : 'Ikke lagret', nok ? `Du har gjort bekkenbunnen ${D.bb[d]} ${D.bb[d] > 1 ? 'ganger' : 'gang'} i dag.` : 'Du må holde på i minst ett minutt for at det skal telle.', kn('lukk', 'Fint'));
    }
    const min = Math.min(240, Math.max(1, Math.round((Date.now() - økt.t0) / 60000))), ov = {};
    for (const [x, v] of Object.entries(økt.ov)) { const r = v.r.filter(n => n != null); if (r.length) ov[x] = { r, ...(OV[x].pl ? { pl: v.pl.filter(n => n != null) } : {}) }; }
    skjema = { ny: 1, key: økt.k, uke: økt.w, kort: økt.kort, dato: iso(new Date(økt.t0)), min, m: økt.m, km: økt.km, ov, folt: 'Passe', etter: '', notat: '' };
    økt = null; skriv('okt', null); skriv('skjema', skjema); vis(1);
  }
  function bekreft() {
    const s = skjema, ro = s.key !== 'G';
    return `<div class="topp"><h1>${s.id ? 'Endre økta' : 'Bekreft økta'}</h1><p>${NAVN[s.key]}, uke ${s.uke}</p></div><div class="stabel">
    ${Object.keys(s.ov || {}).length ? `<section>${Object.entries(s.ov).map(([x, v]) => `<div class="linje rad"><span class="voks">${OV[x].n}</span><b>${v.pl?.length ? plt(Math.max(...v.pl)) + ', ' : ''}${v.r.join(', ')}</b></div>`).join('')}</section>` : ''}
    <section class="stabel" style="margin:0"><h2>Hvordan føltes økta?</h2><div class="valg">${['Lett', 'Passe', 'Tungt'].map(f => `<button data-do="folt:${f}" aria-pressed="${s.folt === f}">${f}</button>`).join('')}</div><h2>Hvordan har du det nå?</h2><div class="valg">${['Sliten', 'Bra', 'Mer energi'].map(f => `<button data-do="etter:${f}" aria-pressed="${s.etter === f}">${f}</button>`).join('')}</div></section>
    <div class="felter"><label>Dato<input type="date" id="b-dato" value="${s.dato}"></label><label>Minutter<input id="b-min" inputmode="numeric" value="${s.min ?? ''}"></label>${ro ? `<label style="grid-column:1/-1">Meter på romaskina<input id="b-m" inputmode="numeric" value="${s.m ?? ''}"></label>` : `<label style="grid-column:1/-1">Kilometer<input id="b-km" inputmode="decimal" value="${s.km != null ? komma(s.km) : ''}"></label>`}</div>
    <label>Notat (valgfritt)<textarea id="b-notat">${esc(s.notat)}</textarea></label>
    ${kn('bekreft', s.id ? 'Lagre endringene' : 'Bekreft og lagre')}${kn('avbryt', s.id ? 'Avbryt' : 'Forkast økta', 'lys')}</div>`;
  }
  const lesSkjema = () => { if (!skjema || !$('b-dato')) return; skjema.dato = $('b-dato').value || skjema.dato; skjema.min = tall($('b-min').value); if ($('b-m')) skjema.m = tall($('b-m').value); if ($('b-km')) skjema.km = tall($('b-km').value); skjema.notat = $('b-notat').value.slice(0, 1000); if (skjema.ny) skriv('skjema', skjema); };
  const lesMåling = () => { if (!$('m-dato')) return; måling.dato = $('m-dato').value; for (const k in MET) if ($('m-' + k)) måling[k] = $('m-' + k).value; };

  const målFeil = (m, v) => m && v && m >= v ? 'Målvekta må være lavere enn vekta nå.' : m && v && m < v * .75 ? 'Det er et stort hopp. Sett et delmål nærmere først, så kan du flytte det senere.' : '';
  const lagreVf = () => { if (velkommen) skriv('velk', { vf, vs, velkommen }); };
  const lesVelk = () => { if (!velkommen) return; document.querySelectorAll('[data-vf]').forEach(e => vf[e.dataset.vf] = e.value.slice(0, 300)); lagreVf(); };
  const valgliste = (k, liste) => `<div class="chips">${liste.map(x => { const v = Array.isArray(x) ? x : [x, x]; return `<button data-do="velg:${k}:${v[0]}" aria-pressed="${(vf[k] || []).map(String).includes(String(v[0]))}">${v[1]}</button>`; }).join('')}</div>`;
  const felt = (k, n, x = 'inputmode="decimal"') => `<label>${n}<input data-vf="${k}" id="w-${k}" autocomplete="off" ${x} value="${esc(vf[k] ?? '')}"></label>`;
  const VSTEG = {
    start: () => ['Hei, Renate!', 'Dette er din egen treningsapp. Du trenger ikke ha trent før.', `<p>De to første ukene er det bare to korte økter i uka. Fra uke 3 blir det tre. Appen viser deg hva du skal gjøre, ett steg om gangen.</p><p>Nå kommer noen spørsmål. <b>Jo mer du forteller, desto bedre kan appen oppmuntre deg og vise hva du får til.</b> Det tar noen minutter, og du kan hoppe over det du vil.</p>${felt('start', 'Når starter du?', 'type="date"')}<p class="dus">Svarene lagres bare i denne telefonen og sendes ingen steder.</p>`],
    mal: () => ['Hva er viktig for deg?', 'Velg så mange du vil.', valgliste('mal', Object.keys(MALT)) + `<label>Hvorfor vil du dette? Skriv med egne ord<textarea data-vf="hvorfor" id="w-hvorfor" placeholder="For eksempel: Jeg vil orke mer sammen med barna">${esc(vf.hvorfor || '')}</textarea></label><p class="dus">Appen minner deg på dette de dagene det er tungt å komme i gang.</p>`],
    naa: () => ['Hvordan har du det nå?', 'Appen spør igjen annenhver uke, så du ser hva som blir bedre.', skalaer(vf, 'vskala') + `<div class="felter">${felt('brus', 'Halvlitere brus i uka')}${felt('godt', 'Dager med godteri i uka')}</div><p class="dus">Svar så ærlig du kan. Det er bare du som ser det, og da blir framgangen lettere å se senere.</p>`],
    kropp: () => ['Målene dine ved start', 'Senere kan du se hva som har endret seg.', `<div class="felter">${felt('midje', 'Livvidde (cm)')}${felt('hofte', 'Hofter (cm)')}${felt('laar', 'Lår (cm)')}${felt('stol', 'Opp fra stol på 30 sek')}${felt('vekt', 'Vekt nå (kg)')}${felt('maal', 'Målvekt (kg)')}</div><p class="dus">Livvidde: rundt magen i navlehøyde. Hofter: der setet er bredest. Lår: midt mellom hofte og kne. Opp fra stol: hvor mange ganger du reiser deg helt opp på 30 sekunder, med armene i kryss.</p><p class="dus">Har du ikke målebånd nå? Fyll det inn senere under Resultater. Du kan også skjule vekt helt under Plan.</p>`],
    hverdag: () => ['Hverdagen din', 'Så rådene passer til livet ditt.', `<h3>Hvilke dager passer best?</h3>${valgliste('dager', [[1, 'Mandag'], [2, 'Tirsdag'], [3, 'Onsdag'], [4, 'Torsdag'], [5, 'Fredag'], [6, 'Lørdag'], [0, 'Søndag']])}<h3>Hva er målet ditt for brus?</h3>${(vf.brusmal ||= 'helg', '')}<div class="chips">${[['helg', 'Bare i helga'], ['gradvis', 'Litt mindre hver uke']].map(([k, n]) => `<button data-do="brusmal:${k}" aria-pressed="${vf.brusmal === k}">${n}</button>`).join('')}</div><h3>Hva kan gjøre det vanskelig?</h3>${valgliste('hinder', Object.keys(TIPS))}<h3>Har du vondt noe sted av og til?</h3>${valgliste('plager', Object.keys(VONDT))}<p class="dus">Har du ikke trent før, er det lurt å ta en prat med fastlegen først. Gjør det alltid hvis du er gravid, har en sykdom, bruker faste medisiner, eller får ubehag i brystet når du anstrenger deg.</p>`],
    glede: () => ['Noe å glede seg til', 'Til slutt: gi deg selv en gulrot.', felt('belonning', 'Hva vil du belønne deg med etter fire hele uker?', 'placeholder="For eksempel: en ny treningstopp"') + felt('plagg', 'Et plagg du vil kjenne forskjell i', 'placeholder="For eksempel: den blå buksa"') + '<p class="dus">Prøv plagget i dag, og igjen om noen uker. Klær viser ofte forskjell før vekta gjør det.</p>']
  };
  const vsteg = () => velkommen === 'endre' ? ['mal', 'hverdag', 'glede'] : Object.keys(VSTEG);
  function velk() {
    vf.start ||= innst().start;
    const S = vsteg(), [t, u, h] = VSTEG[S[vs]](), siste = vs === S.length - 1;
    return `<div class="topp">${vs || velkommen === 'endre' ? '<button class="lenke" style="color:#fff" data-do="vbak">Tilbake</button>' : ''}<h1>${t}</h1><p>${u}</p></div>${S[vs] === 'start' ? `<div class="scene">${Fig.svg('gatur', 0, 'lev')}</div>` : ''}<div class="stabel"><div class="frem"><i style="width:${(vs + 1) / S.length * 100}%"></i></div>${h}<p id="w-feil" role="alert" style="color:var(--korT)"></p>${kn('vfram', siste ? velkommen === 'endre' ? 'Lagre' : 'Kom i gang' : 'Neste')}</div>`;
  }
  const iVelk = ['midje', 'hofte', 'laar', 'stol', 'vekt', 'brus', 'godt'];

  // ---------- Visning ----------
  function vis(tilTopp) {
    const a = $('app'), i = !!(økt || skjema || velkommen);
    a.className = økt ? 'iokt' : '';
    a.innerHTML = velkommen ? velk() : økt ? visØkt() : skjema ? bekreft() : detalj?.ov ? ovelse() : detalj?.logg ? loggDetalj() : detalj?.k ? seØkt() : { hjem, ovelser, logg, maal, plan }[tab]();
    $('nav').style.display = i ? 'none' : '';
    $('nav').innerHTML = [['hjem', 'Hjem'], ['ovelser', 'Øvelser'], ['logg', 'Logg'], ['maal', 'Resultater'], ['plan', 'Plan']].map(([k, n]) => `<button data-do="tab:${k}" ${tab === k ? 'aria-current="page"' : ''}>${svgI(IK[k])}${n}</button>`).join('');
    if (!i && tab === 'maal') tegnGraf();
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
    manuell: (k, w) => { skjema = { ny: 1, key: k, uke: +w, dato: idag(), min: varighet(k, pw(+w)), m: null, km: null, ov: {}, folt: 'Passe', etter: '', notat: '' }; detalj = null; vis(1); },
    startnaa: () => dialog('Starte i dag?', `Uke 1 blir da ${kortD(idag())}–${kortD(pluss(idag(), 6))}. Du kan endre startdatoen under Plan.`, kn('startok', 'Ja, start nå') + kn('lukk', 'Nei, vent', 'lys')),
    startok: () => { lagre('innst', 'plan', { ...innst(), start: idag() }); lukk(); vis(1); },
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
    etter: f => { lesSkjema(); skjema.etter = skjema.etter === f ? '' : f; vis(); },
    vane: d => { if (d <= idag()) { lagre('vane', d, D.vane[d] ? null : { ja: 1 }); vis(); } },
    vekt: () => { lagre('innst', 'plan', { ...innst(), vekt: !innst().vekt }); if (!innst().vekt && metrikk === 'vekt') metrikk = 'energi'; vis(); },
    kopier: async () => { const t = JSON.stringify(D); try { await navigator.clipboard.writeText(t); $('kopisvar').textContent = 'Kopiert. Lim det inn i en melding eller et notat til deg selv.'; } catch { $('innkopi').value = t; $('innkopi').select(); $('kopisvar').textContent = 'Merk teksten i feltet, og kopier den.'; } },
    hentinn: () => { try { const n = JSON.parse($('innkopi').value), rent = { log: {}, maal: {}, innst: {}, vane: {}, brus: {}, bonus: {}, bb: {} }; if (!n || typeof n.log !== 'object' || typeof n.maal !== 'object') throw 0; D = { ...rent, ...n }; skriv('data', D); vis(1); dialog('Kopien er hentet inn', 'Alle økter og målinger er på plass.', kn('lukk', 'Fint')); } catch { $('kopisvar').textContent = 'Det gikk ikke. Lim inn hele teksten du kopierte.'; } },
    velg: (k, v) => { lesVelk(); const a = (vf[k] || []).map(String); vf[k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; lagreVf(); vis(); },
    brusmal: k => { lesVelk(); vf.brusmal = k; lagreVf(); vis(); },
    brus: d => { if (d > idag()) return; const før = brusUker(); lagre('brus', d, D.brus[d] ? null : { ja: 1 }); vis(); if (brusUker() > før) dialog(brusUker() === 4 ? 'Nytt merke: Brusfri måned' : brusUker() === 1 ? 'Nytt merke: Brusfri uke' : 'Fem av fem!', 'Du klarte alle hverdagene. Nå er det helg, så kos deg.', kn('lukk', 'Fint')); },
    bonus: w => { lagre('bonus', 'u' + w, D.bonus['u' + w] ? null : { ja: 1, dato: idag() }); vis(); },
    vskala: (k, n) => { lesVelk(); vf[k] = vf[k] === n ? '' : n; lagreVf(); vis(); },
    skala: (k, n) => { lesMåling(); måling[k] = String(måling[k]) === n ? '' : n; vis(); },
    vbak: () => { lesVelk(); if (vs) { vs--; lagreVf(); } else { velkommen = false; vf = {}; skriv('velk', null); } vis(1); },
    omdeg: () => { const o = om(); vf = { ...o, dager: o.dager.map(String) }; vs = 0; velkommen = 'endre'; detalj = null; vis(1); },
    vfram: () => {
      lesVelk(); const S = vsteg();
      if (S[vs] === 'naa' || S[vs] === 'kropp') { for (const k of [...iVelk, 'maal']) if (String(vf[k] ?? '').trim() && verdi(vf[k]) == null) return $('w-feil').textContent = 'Skriv bare tall, for eksempel 82,5.'; const fe = målFeil(tall(vf.maal), tall(vf.vekt)); if (fe) return $('w-feil').textContent = fe; }
      if (vs < S.length - 1) { vs++; lagreVf(); return vis(1); }
      lagre('innst', 'om', { mal: vf.mal || [], hinder: vf.hinder || [], plager: vf.plager || [], dager: (vf.dager || []).map(Number), hvorfor: (vf.hvorfor || '').trim(), belonning: (vf.belonning || '').trim(), plagg: (vf.plagg || '').trim(), brusmal: vf.brusmal || 'helg' });
      if (velkommen !== 'endre') {
        const m = { dato: idag() }; for (const k of [...SKALA, ...iVelk]) { const n = verdi(vf[k]); if (n != null) m[k] = n; }
        if (Object.keys(m).length > 1) lagre('maal', 'm' + Date.now(), m);
        lagre('innst', 'plan', { ...innst(), start: vf.start || innst().start, maalvekt: tall(vf.maal) });
        try { navigator.storage?.persist?.(); } catch { }
      }
      velkommen = false; vf = {}; vs = 0; skriv('velk', null); vis(1);
    },
    folt: f => { lesSkjema(); skjema.folt = f; vis(); },
    bekreft: () => { lesSkjema(); const { ny, id, ...s } = skjema; if (s.dato > idag()) s.dato = idag(); const før = merker().filter(x => x[2]).map(x => x[0]); lagre('log', id || 'o' + Date.now(), { ...s, ts: s.ts || Date.now() }); skjema = null; skriv('skjema', null); tab = id ? 'logg' : 'hjem'; if (!id) { const ks = okter(pw(s.uke)), g = ks.filter(k => gjort(s.uke, k)).length, nye = merker().filter(x => x[2] && !før.includes(x[0])).map(x => x[0]); dialog(nye.length ? 'Nytt merke: ' + nye[0] : 'Bra jobba!', (nye.includes('Fire hele uker') && om().belonning ? `Nå har du fortjent belønningen din: ${esc(om().belonning)}. ` : '') + (g >= ks.length ? 'Alle øktene denne uka er gjort. Nyt hvilen, den har du fortjent.' : `Du har gjort ${g} av ${ks.length} økter i uke ${s.uke}.`), kn('lukk', 'Fint')); } vis(1); try { våken?.release(); } catch { } },
    avbryt: () => { if (skjema.id) { skjema = null; return vis(1); } dialog('Forkaste økta?', 'Da blir den ikke lagret i loggen.', kn('forkastskjema', 'Forkast') + kn('lukk', 'Nei, gå tilbake', 'lys')); },
    forkastskjema: () => { lukk(); skjema = null; skriv('skjema', null); vis(1); },
    endre: id => { skjema = { ...D.log[id], id }; detalj = null; vis(1); },
    slett: (kol, id) => dialog(kol === 'log' ? 'Slette økta?' : 'Slette målingen?', 'Dette kan ikke angres.', kn(`slettok:${kol}:${id}`, 'Slett') + kn('lukk', 'Behold', 'lys')),
    slettok: (kol, id) => { lagre(kol, id, null); lukk(); detalj = null; vis(1); },
    met: k => { lesMåling(); metrikk = k; vis(); },
    lagremaal: () => { lesMåling(); const m = { dato: måling.dato || idag() }; for (const k in MET) { const n = verdi(måling[k]); if (n != null) m[k] = n; else if (String(måling[k] ?? '').trim()) return $('m-feil').textContent = `Sjekk feltet «${MET[k][0]}». Skriv bare tall, for eksempel 82,5.`; } if (Object.keys(m).length < 2) return $('m-feil').textContent = 'Fyll ut minst ett felt.'; lagre('maal', måling.id || 'm' + Date.now(), m); måling = {}; vis(1); },
    endremaal: id => { const m = D.maal[id]; måling = { id, dato: m.dato }; for (const k in MET) if (m[k] != null) måling[k] = komma(m[k]); vis(); $('m-dato').scrollIntoView({ block: 'center' }); },
    avbrytmaal: () => { måling = {}; vis(1); },
    skyv: n => { lagre('innst', 'plan', { ...innst(), start: pluss(innst().start, +n) }); vis(1); },
    bekken: v => { lagre('innst', 'plan', { ...innst(), bekken: v === 'ja' }); vis(); },
    lyd: () => { lagre('innst', 'plan', { ...innst(), lyd: !innst().lyd }); vekkLyd(); vis(); setTimeout(pip, 50); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; for (const d of b.dataset.do.split(';')) { const [f, ...a] = d.split(':'); G[f]?.(...a); } });
  document.addEventListener('change', e => { if (e.target.id === 'maalvekt') { const m = tall(e.target.value), q = målinger().filter(x => x.vekt), fe = målFeil(m, q[q.length - 1]?.vekt); $('mv-feil').textContent = fe; if (!fe) lagre('innst', 'plan', { ...innst(), maalvekt: m }); } if (e.target.id === 'startdato' && e.target.value) { lagre('innst', 'plan', { ...innst(), start: e.target.value }); vis(); } });
  document.addEventListener('input', () => { if (velkommen) lesVelk(); else if (skjema) lesSkjema(); else if (økt) { lesSpor(); lagreØkt(); } else if (tab === 'maal') lesMåling(); });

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
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (økt) holdVåken(); else if (!skjema && !velkommen && tab === 'hjem' && !detalj) vis(); } });
  let bredde = innerWidth; addEventListener('resize', () => { if (innerWidth !== bredde) { bredde = innerWidth; tegnGraf(); } });

  if (document.querySelector('meta[name=pwa]')) navigator.serviceWorker?.register('sw.js').catch(() => { });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => { lesMåling(); lesSkjema(); lesVelk(); return { tab, visUke, detalj, måling, metrikk, økt, skjema, vf, vs, velkommen }; });
  const oppstart = d => {
    if (d?.tab) ({ tab, visUke, detalj, måling, metrikk, vf, vs, velkommen } = d);
    if (d?.økt) økt = d.økt; skjema = d?.skjema || les('skjema', null);
    vis();
  };
  if (hot?.ready) hot.ready(oppstart); else oppstart(hot?.data);
}
