// Øvelser og treningsplan. pl = antall plater foreslått første gang.
const OV = {
  bryst: { n: 'Sittende brystpress', sted: 'Multigym, setet foran', m: 'Bryst, skuldre og triceps', pl: 3, bytt: 'pecdec', g: ['Still setet så håndtakene er i brysthøyde.', 'Sitt med hele ryggen mot puta og føttene i gulvet.', 'Skyv bøylen rett fram til armene nesten er strake.', 'Slipp rolig tilbake, omtrent 2–3 sekunder.'], f: ['Ikke løft skuldrene mot ørene.', 'Ikke lås albuene helt ut.'] },
  nedtrekk: { n: 'Nedtrekk', sted: 'Multigym, lang stang oppe', m: 'Bred rygg og biceps', pl: 4, g: ['Ta tak i stanga litt bredere enn skuldrene, og sett deg.', 'Brystet fram og skuldrene ned.', 'Trekk stanga ned til øvre del av brystet. Tenk at albuene skal ned mot hoftene.', 'Slipp rolig opp til armene er nesten strake.'], f: ['Trekk aldri stanga ned bak nakken.', 'Ikke kast overkroppen bakover for å få fart.'] },
  roing: { n: 'Sittende roing', sted: 'Multigym, kort stang nederst', m: 'Øvre del av ryggen og biceps', pl: 4, g: ['Sitt på matta med føttene mot tverrstaget og lett bøyde knær.', 'Hold ryggen rett og armene strake fram.', 'Trekk stanga mot magen, og klem skulderbladene sammen.', 'Slipp rolig fram igjen uten å krumme ryggen.'], f: ['Ikke sving med overkroppen.', 'Pass på at kjettingen er godt festet i kroken.'] },
  kneboy: { n: 'Knebøy i apparatet', sted: 'Multigym, fotplata', m: 'Lår og sete', pl: 2, bytt: 'stolkneboy', g: ['Stå på fotplata med føttene i skulderbredde og putene på skuldrene.', 'Stram magen og hold blikket fram.', 'Sett deg rolig ned og bakover. Stopp før det gjør vondt i knærne, gjerne på halv dybde i starten.', 'Press deg opp gjennom hælene.'], f: ['Knærne skal peke samme vei som tærne.', 'Gå bare så dypt at ryggen holder seg rett.'] },
  benvippe: { n: 'Benvippe', sted: 'Multigym, setet foran', m: 'Forsiden av lårene', pl: 2, g: ['Sitt godt bak i setet med anklene bak de nederste rullene.', 'Hold i setet med hendene.', 'Strekk knærne rolig til beina nesten er rette.', 'Hold ett sekund, og senk sakte.'], f: ['Ikke spark vekta opp.', 'Får du vondt i kneet, tar du lettere vekt eller hopper over.'] },
  pecdec: { n: 'Pec-dec', sted: 'Multigym, setet bak', m: 'Bryst', pl: 2, g: ['Sitt med ryggen mot puta og underarmene mot de myke rullene.', 'Overarmene skal være omtrent vannrette.', 'Før armene rolig sammen foran brystet.', 'Hold ett sekund, og slipp sakte tilbake.'], f: ['Ikke la armene gå lenger bak enn skuldrene.', 'Start lett. Skuldrene trenger tilvenning.'] },
  triceps: { n: 'Nedpress for triceps', sted: 'Multigym, øvre trekk', m: 'Baksiden av overarmene', pl: 2, g: ['Stå vendt mot apparatet, og ta tak i den øvre stanga.', 'Hold albuene tett inntil kroppen.', 'Press ned til armene er strake.', 'Slipp rolig opp til underarmene er litt over vannrett.'], f: ['Bare underarmene skal bevege seg.', 'Ikke len kroppsvekta over stanga.'] },
  biceps: { n: 'Bicepscurl', sted: 'Multigym, kort stang nederst', m: 'Forsiden av overarmene', pl: 2, g: ['Stå vendt mot apparatet med håndflatene opp under stanga.', 'Hold albuene i ro ved siden av kroppen.', 'Løft stanga mot skuldrene.', 'Senk sakte til armene nesten er strake.'], f: ['Ikke sving med ryggen.', 'Blir det umulig uten å svinge, er vekta for tung.'] },
  kneloft: { n: 'Kneløft', sted: 'Multigym, dips-stasjonen', m: 'Mage og hofter', bytt: 'sideplanke', g: ['Støtt underarmene på putene, og hold i håndtakene.', 'Press skuldrene ned og ryggen mot puta.', 'Løft knærne rolig opp mot magen.', 'Senk beina kontrollert.'], f: ['Ikke sving med beina.', 'For tungt? Bytt til sideplanke.'] },
  hoftehev: { n: 'Hoftehev', sted: 'Matte', m: 'Sete og baksiden av lårene', g: ['Ligg på ryggen med bøyde knær og føttene i gulvet.', 'Stram magen og setet.', 'Løft hoftene til kroppen er rett fra skuldre til knær.', 'Hold ett sekund øverst, og senk rolig.'], f: ['Ikke svai i korsryggen.', 'For lett? Ta ett bein om gangen.'] },
  planke: { n: 'Planke', sted: 'Matte', m: 'Mage og kjerne', tid: 1, g: ['Støtt deg på underarmene, med albuene rett under skuldrene.', 'Hold kroppen rett som en planke fra hode til hæl.', 'Stram magen og setet, og pust rolig.'], f: ['Ikke la hoftene synke ned.', 'For tungt? Ha knærne i gulvet.'] },
  sideplanke: { n: 'Sideplanke', sted: 'Matte', m: 'Siden av magen', tid: 1, side: 1, bytt: 'kneloft', g: ['Ligg på siden med albuen rett under skulderen.', 'Løft hoftene til kroppen er rett.', 'Hold tiden ut, og bytt side.'], f: ['Ikke la hoftene synke ned eller falle bakover.', 'For tungt? Bøy knærne og støtt deg på det nederste.'] },
  utfall: { n: 'Utfall bakover', sted: 'Matte, uten vekt', m: 'Lår, sete og balanse', side: 1, g: ['Stå rett opp og ned med hendene på hoftene.', 'Ta et langt steg bakover, og senk kneet mot matta.', 'Press deg opp med det fremste beinet.', 'Ta alle på ett bein før du bytter.'], f: ['Hold overkroppen rett.', 'Støtt deg til en vegg hvis balansen er dårlig.'] },
  armheving: { n: 'Armhevinger på benk', sted: 'Stødig benk eller kasse', m: 'Bryst, skuldre og triceps', bytt: 'pecdec', g: ['Sett hendene på benken, litt bredere enn skuldrene.', 'Gå bakover med føttene til kroppen er rett.', 'Senk brystet mot benkekanten.', 'Press deg opp igjen.'], f: ['Benken må stå støtt mot en vegg.', 'For tungt? Bruk noe høyere, som en vegg.'] },
  stolkneboy: { n: 'Knebøy til stol', sted: 'Stødig stol', m: 'Lår og sete', g: ['Stå foran en stødig stol med føttene i skulderbredde.', 'Strekk armene fram, og stram magen.', 'Sett deg rolig bakover til du så vidt kjenner stolen.', 'Press deg opp igjen gjennom hælene.'], f: ['Sett stolen inntil en vegg så den ikke sklir.', 'For tungt? Sett deg helt ned mellom hver gang.'] },
  stegopp: { n: 'Steg opp', sted: 'Trapp eller lav kasse', m: 'Lår og sete', side: 1, bytt: 'hoftehev', g: ['Stå foran et trappetrinn eller en lav, stødig kasse.', 'Sett hele den ene foten opp på trinnet.', 'Press deg opp med det beinet, og sett den andre foten ved siden av.', 'Gå rolig ned igjen. Ta alle på ett bein før du bytter.'], f: ['Hold i et rekkverk hvis du trenger støtte.', 'Kneet skal peke samme vei som tærne.'] },
  sidebein: { n: 'Beinløft på siden', sted: 'Matte', m: 'Hofter og sete', side: 1, g: ['Ligg på siden med hodet på armen og beina strake.', 'Legg den andre hånda i gulvet foran deg.', 'Løft det øverste beinet rolig.', 'Senk sakte uten å hvile helt nede.'], f: ['Hold hoftene rett over hverandre.', 'Løft bare så høyt at kroppen ligger i ro.'] },
  haelbro: { n: 'Hoftehev på hælene', sted: 'Matte', m: 'Baksiden av lårene og setet', bytt: 'hoftehev', g: ['Ligg på ryggen med hælene i gulvet, litt lenger ut enn ved vanlig hoftehev.', 'Løft tærne, så bare hælene er i matta.', 'Press hælene ned og løft hoftene.', 'Hold to sekunder øverst, og senk rolig.'], f: ['Ha hele tiden litt bøy i knærne.', 'Får du krampe eller vondt, flytter du hælene nærmere setet.'] },
  balanse: { n: 'Balanse på ett bein', sted: 'Matte, ved en vegg', m: 'Kontroll rundt kne og ankel', tid: 1, side: 1, g: ['Stå nær en vegg, så du kan støtte deg.', 'Løft det ene beinet, og bøy litt i kneet du står på.', 'Hold kneet rett over tærne.', 'Hold tiden ut, og bytt bein.'], f: ['Kneet skal ikke falle innover.', 'For lett? Se til siden, eller stå på en sammenrullet matte.'] },
  tahev: { n: 'Tåhev i apparatet', sted: 'Multigym, fotplata', m: 'Leggene', pl: 3, g: ['Stå på fotplata med putene på skuldrene og føttene i hoftebredde.', 'Hold knærne nesten strake, men ikke låst.', 'Løft hælene så høyt du klarer.', 'Hold ett sekund øverst, og senk på 2–3 sekunder.'], f: ['Ikke hopp opp. Rolig tempo gir mest til leggene.', 'Ta de siste repetisjonene helt opp, også når det svir.'] },
  romaskin: { n: 'Romaskin', sted: 'Sur-Plus R200', m: 'Kondisjon og hele kroppen', kond: 1, g: ['Spenn fast føttene, og ta tak i håndtaket med strake armer.', 'Skyv fra med beina først.', 'Len deg litt bakover, og trekk håndtaket mot magen.', 'Tilbake: armene fram, så overkroppen, og til slutt bøyer du knærne.'], f: ['Hold ryggen rett. Kraften kommer fra beina.', 'Bruk nivå 2–3 til oppvarming, 4 i jevnt tempo og 4–6 i intervaller.', '20–24 tak i minuttet i jevnt tempo, 24–28 i intervaller.'] },
  knipligg: { n: 'Bekkenbunn, liggende', sted: 'Seng eller matte', m: 'Musklene i bunnen av bekkenet', tid: 1, bb: 1, g: ['Ligg på ryggen med bøyde knær og føttene i underlaget.', 'Knip rundt endetarmen, som når du holder igjen luft. Trekk så opp og fram, som når du stopper en vannlating.', 'Hold mens klokka går. Pust rolig hele tiden.', 'Slipp helt av i pausen. Det er like viktig som selve knipet.'], f: ['Mage, lår og sete skal være avslappet. Kjenn etter med en hånd på magen.', 'Kjennes det riktig, løfter alt seg litt opp og innover foran.', 'Ikke øv mens du later vannet.'] },
  knipsitt: { n: 'Bekkenbunn, sittende', sted: 'Stol', m: 'Musklene i bunnen av bekkenet', tid: 1, bb: 1, g: ['Sitt rett på en fast stol med føttene i gulvet og litt avstand mellom knærne.', 'Knip rundt endetarmen, som når du holder igjen luft. Trekk så opp og fram, som når du stopper en vannlating.', 'Hold mens klokka går. Pust rolig hele tiden.', 'Slipp helt av i pausen. Det er like viktig som selve knipet.'], f: ['Mage, lår og sete skal være avslappet. Kjenn etter med en hånd på magen.', 'Kjennes det riktig, løfter alt seg litt opp og innover foran.', 'Ikke øv mens du later vannet.'] },
  knipsta: { n: 'Bekkenbunn, stående', sted: 'Hvor som helst', m: 'Musklene i bunnen av bekkenet', tid: 1, bb: 1, g: ['Stå med føttene i hoftebredde og lett bøy i knærne.', 'Knip rundt endetarmen, som når du holder igjen luft. Trekk så opp og fram, som når du stopper en vannlating.', 'Hold mens klokka går. Pust rolig hele tiden.', 'Slipp helt av i pausen. Det er like viktig som selve knipet.'], f: ['Mage, lår og sete skal være avslappet. Kjenn etter med en hånd på magen.', 'Kjennes det riktig, løfter alt seg litt opp og innover foran.', 'Ikke øv mens du later vannet.'] },
  gatur: { n: 'Rask gåtur', sted: 'Ute', m: 'Kondisjon, lår og legger', kond: 1, g: ['Gå rolig de første og siste 5 minuttene.', 'Gå så fort at du puster tydelig mer enn vanlig.', 'Du skal fortsatt kunne snakke i korte setninger.', 'Bruk armene aktivt, og velg gjerne en rute med bakker.'], f: ['Bruk refleks og hodelykt når det er mørkt.', 'Bruk brodder når det er glatt.'] }
};
const HOVED = ['bryst', 'roing', 'nedtrekk'], ARMER = ['biceps', 'triceps'], BEIN = ['kneboy', 'stolkneboy', 'stegopp', 'sidebein', 'haelbro'];
// Vises på øvelser som belaster knærne.
const KNE = { kneboy: 'Gå høyst til halv dybde, og aldri dypere enn at lårene er vannrette. Hold knærne over tærne, og ikke vri.', stolkneboy: 'Bruk en høy stol. Hold knærne over tærne, og sett deg rolig.', stegopp: 'Lavt trinn, 10–15 cm. Ta det svakeste beinet først, og gjør like mange på det andre.', haelbro: 'Baksiden av lårene hjelper til med å holde kneet stabilt. Derfor er denne viktig.', benvippe: 'Er ikke med i planen din. Den kan strekke på fremre korsbånd når beinet er nesten strakt. Spør en fysioterapeut før du bruker den.', utfall: 'Er ikke med i planen din, fordi kneet lettere kan vri seg her.', romaskin: 'Stopp framme når knærne er bøyd omtrent 90 grader. Hold knærne rett over føttene.', gatur: 'Velg jevnt underlag. Gå rolig nedover, og bruk gjerne staver. Motbakke er bra.' };
// Etter en økt med vonde knær byttes de tyngste kneøvelsene neste gang.
const SKAANE = { kneboy: 'stolkneboy', stegopp: 'sidebein' };
const FASER = [[1, 3, 'Rolig start', 'Én styrkeøkt, én roøkt og én gåtur. Du skal føle at du kunne gjort mer.'], [4, 8, 'Grunnlag', 'To hjemmeøkter og én gåtur. Lær øvelsene godt.'], [9, 16, 'Bygge', 'Mer vekt og lengre intervaller. Flytt gjerne én økt til morgenen.'], [17, 24, 'Forme', 'Tyngst styrke og lengst gåturer fram mot sommeren.']];
const LETT = [8, 12, 16, 20];
const fase = w => w <= 3 ? 0 : w <= 8 ? 1 : w <= 16 ? 2 : 3;
const GA = [35, 40, 45, 50, 50, 55, 60, 45, 60, 60, 65, 50, 65, 70, 75, 55, 75, 75, 80, 60, 80, 85, 90, 90];
const NAVN = { S: 'Styrkeøkt', R: 'Roøkt', G: 'Rask gåtur', A: 'Økt A', B: 'Økt B', K: 'Ekstra kondisjon', P: 'Bekkenbunn' };
const FIGUR = { S: 'bryst', R: 'romaskin', G: 'gatur', A: 'biceps', B: 'nedtrekk', K: 'romaskin', P: 'knipligg' };
// Bekkenbunn: liggende først, så sittende, så stående. [sekunder knip, sekunder hvile, antall] per fase.
const KNIP = ['knipligg', 'knipsitt', 'knipsta', 'knipsta'], KNIPTID = [[5, 10, 8], [6, 10, 10], [8, 10, 10], [10, 10, 10]];
const okter = w => w <= 3 ? ['S', 'R', 'G'] : ['A', 'B', 'G'];

function dose(id, w) {
  const f = fase(w), l = LETT.includes(w) ? 1 : 0, h = HOVED.includes(id);
  if (id === 'balanse') return { sett: 2 - l, lo: f < 2 ? 20 : 30, hi: f < 2 ? 30 : 45 };
  if (OV[id].tid) {
    const [lo, hi] = (id === 'planke' ? [[20, 30], [30, 40], [40, 50], [50, 60]] : [[15, 20], [15, 20], [25, 30], [30, 40]])[f];
    return { sett: Math.max(1, [2, 2, 3, 3][f] - l), lo, hi };
  }
  if (f === 0) return w < 3 ? { sett: 2, lo: 12, hi: 12 } : { sett: 3, lo: 10, hi: 10 };
  if (id === 'tahev') return { sett: 3 - l, lo: 12, hi: 20 };
  if (ARMER.includes(id)) return { sett: 3 - l, lo: [0, 10, 8, 8][f], hi: 12 };
  if (BEIN.includes(id)) return { sett: 3 - l, lo: OV[id].side ? 8 : 10, hi: OV[id].side ? 12 : 15 };
  if (h) return { sett: 3 - l, lo: [0, 10, 8, 6][f], hi: [0, 12, 12, 10][f] };
  if (id === 'kneloft') return { sett: [0, 2, 3, 3][f] - l, lo: 8, hi: [0, 10, 12, 15][f] };
  return { sett: [0, 2, 3, 3][f] - l, lo: 10, hi: [0, 12, 12, 15][f] };
}

function rodel(key, w, kort) {
  const f = fase(w), l = LETT.includes(w), s = [], legg = (n, min, hardt) => s.push({ n, sek: Math.round(min * 60), hardt });
  if (kort) { legg('Jevnt tempo, nivå 4', 5, 1); return s; }
  if (key === 'A') { legg('Jevnt tempo, nivå 4', l ? 8 : [0, 10, w < 13 ? 12 : 15, 15][f], 1); legg('Rolig avslutning, nivå 2', 2); }
  if (key === 'B') { const [n, m, p] = [0, [6, 1, 1], [5, 2, 1], [4, 3, 2]][f], ant = l ? Math.ceil(n / 2) : n; for (let i = 1; i <= ant; i++) { legg(`Raskt, drag ${i} av ${ant}`, m, 1); legg('Rolig', p); } legg('Rolig avslutning, nivå 2', 2); }
  if (key === 'R') { const [n, m, p] = [[3, 5, 1], [3, 6, 1], [2, 10, 2]][w - 1]; legg('Rolig oppvarming, nivå 2', 5); for (let i = 1; i <= n; i++) { legg(`Jevnt tempo, drag ${i} av ${n}`, m, 1); if (i < n) legg('Pause, ro helt lett', p); } legg('Rolig avslutning, nivå 2', 5); }
  return s;
}
const gaTekst = w => { const f = fase(w), n = LETT.includes(w) ? 2 : 4; return f === 2 ? `Legg inn ${n} × 3 minutter ekstra fort underveis.` : f === 3 ? `Legg inn ${n} × 4 minutter fort, helst i motbakke.` : 'Jevnt, raskt tempo hele veien.'; };

// Lager økta som en rekke enkle steg: ett steg = én runde av én øvelse.
function lagSteg(key, w, kort, bytte = {}) {
  const b = id => bytte[id] || id, ut = [];
  if (key === 'G') return [{ t: 'tid', ex: 'gatur', del: [{ n: 'Gåtur', sek: GA[w - 1] * 60, hardt: 1 }], spor: 'km', info: gaTekst(w) }];
  if (key === 'R') return [{ t: 'tid', ex: 'romaskin', del: rodel('R', w), spor: 'm' }];
  if (key === 'K') { const ga = bytte.K === 'gatur', min = LETT.includes(w) ? 15 : [15, 20, 25, 35][fase(w)]; return [{ t: 'tid', ex: ga ? 'gatur' : 'romaskin', del: [{ n: 'Rolig oppvarming', sek: 300 }, { n: ga ? 'Raskt tempo' : 'Jevnt tempo, nivå 4', sek: min * 60, hardt: 1 }, { n: 'Rolig avslutning', sek: 180 }], spor: ga ? 'km' : 'm' }]; }
  if (key === 'P') {
    const f = fase(w), [knip, hvil, n] = KNIPTID[f], del = [{ n: 'Finn stillingen, og pust rolig', sek: 15 }];
    for (let i = 1; i <= n; i++) del.push({ n: `Knip ${i} av ${n}`, sek: knip, hardt: 1 }, { n: 'Slipp helt av', sek: hvil });
    del.push({ n: 'Korte knip: knip og slipp i rolig takt', sek: 40, hardt: 1 }, { n: 'Slipp av, og pust ned i magen', sek: 20 });
    return [{ t: 'tid', ex: KNIP[f], del }];
  }
  ut.push({ t: 'tid', ex: 'romaskin', opp: 1, del: [{ n: 'Rolig oppvarming, nivå 2–3', sek: 300 }] });
  const grupper = key === 'S' ? [['stolkneboy', 'bryst'], ['nedtrekk', 'hoftehev'], ['roing', 'tahev'], ['biceps', 'triceps'], ['planke', 'balanse']]
    : key === 'A' ? [['kneboy', 'bryst'], ['roing', 'hoftehev'], ['biceps', 'triceps'], ['tahev', 'planke', 'balanse']]
      : [['nedtrekk', 'stegopp'], ['armheving', 'haelbro'], ['triceps', 'biceps'], ['tahev', 'kneloft']];
  for (const g of kort && key !== 'S' ? grupper.slice(0, 2) : grupper) {
    const d = g.map(b).map(ex => ({ ex, ...dose(ex, w) }));
    if (kort) d.forEach(x => x.sett = Math.min(2, x.sett));
    for (let r = 1; r <= Math.max(...d.map(x => x.sett)); r++) for (const x of d) if (r <= x.sett) ut.push({ t: 'sett', ex: x.ex, r, av: x.sett, lo: x.lo, hi: x.hi, pause: g.length > 1 ? 45 : 60 });
  }
  if (key !== 'S') ut.push({ t: 'tid', ex: 'romaskin', del: rodel(key, w, kort), spor: 'm' });
  return ut;
}
function varighet(key, w, kort) {
  let s = 0; for (const x of lagSteg(key, w, kort)) s += x.t === 'tid' ? x.del.reduce((a, d) => a + d.sek, 0) : 55 + x.pause * .9;
  return Math.round(s / 300) * 5;
}

// Minutter kondisjon en økt gir. Styrkeøktene teller bare med tida på romaskina.
const kondMin = (key, w) => key === 'P' ? 0 : Math.round(lagSteg(key, w).filter(s => OV[s.ex].kond).reduce((a, s) => a + s.del.reduce((b, d) => b + d.sek, 0), 0) / 60);
const kondPlan = w => [...okter(w), ...(w > 3 ? ['K'] : [])].reduce((a, k) => a + kondMin(k, w), 0);
