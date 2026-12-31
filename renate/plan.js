// Øvelser og treningsplan. pl = antall plater foreslått første gang.
const OV = {
  bryst: { n: 'Sittende brystpress', sted: 'Multigym, setet foran', m: 'Bryst, skuldre og triceps', pl: 1, bytt: 'pecdec', g: ['Still setet så håndtakene er i brysthøyde.', 'Sitt med hele ryggen mot puta og føttene i gulvet.', 'Skyv bøylen rett fram til armene nesten er strake.', 'Slipp rolig tilbake, omtrent 2–3 sekunder.'], f: ['Ikke løft skuldrene mot ørene.', 'Ikke lås albuene helt ut.'] },
  nedtrekk: { n: 'Nedtrekk', sted: 'Multigym, lang stang oppe', m: 'Bred rygg og biceps', pl: 2, g: ['Ta tak i stanga litt bredere enn skuldrene, og sett deg.', 'Brystet fram og skuldrene ned.', 'Trekk stanga ned til øvre del av brystet. Tenk at albuene skal ned mot hoftene.', 'Slipp rolig opp til armene er nesten strake.'], f: ['Trekk aldri stanga ned bak nakken.', 'Ikke kast overkroppen bakover for å få fart.'] },
  roing: { n: 'Sittende roing', sted: 'Multigym, kort stang nederst', m: 'Øvre del av ryggen og biceps', pl: 2, g: ['Sitt på matta med føttene mot tverrstaget og lett bøyde knær.', 'Hold ryggen rett og armene strake fram.', 'Trekk stanga mot magen, og klem skulderbladene sammen.', 'Slipp rolig fram igjen uten å krumme ryggen.'], f: ['Ikke sving med overkroppen.', 'Pass på at kjettingen er godt festet i kroken.'] },
  kneboy: { n: 'Knebøy i apparatet', sted: 'Multigym, fotplata', m: 'Lår og sete', pl: 2, g: ['Stå på fotplata med føttene i skulderbredde og putene på skuldrene.', 'Stram magen og hold blikket fram.', 'Sett deg ned og bakover, som på en stol.', 'Press deg opp gjennom hælene.'], f: ['Knærne skal peke samme vei som tærne.', 'Gå bare så dypt at ryggen holder seg rett.'] },
  benvippe: { n: 'Benvippe', sted: 'Multigym, setet foran', m: 'Forsiden av lårene', pl: 2, g: ['Sitt godt bak i setet med anklene bak de nederste rullene.', 'Hold i setet med hendene.', 'Strekk knærne rolig til beina nesten er rette.', 'Hold ett sekund, og senk sakte.'], f: ['Ikke spark vekta opp.', 'Får du vondt i kneet, tar du lettere vekt eller hopper over.'] },
  pecdec: { n: 'Pec-dec', sted: 'Multigym, setet bak', m: 'Bryst', pl: 1, g: ['Sitt med ryggen mot puta og underarmene mot de myke rullene.', 'Overarmene skal være omtrent vannrette.', 'Før armene rolig sammen foran brystet.', 'Hold ett sekund, og slipp sakte tilbake.'], f: ['Ikke la armene gå lenger bak enn skuldrene.', 'Start lett. Skuldrene trenger tilvenning.'] },
  triceps: { n: 'Nedpress for triceps', sted: 'Multigym, øvre trekk', m: 'Baksiden av overarmene', pl: 1, g: ['Stå vendt mot apparatet, og ta tak i den øvre stanga.', 'Hold albuene tett inntil kroppen.', 'Press ned til armene er strake.', 'Slipp rolig opp til underarmene er litt over vannrett.'], f: ['Bare underarmene skal bevege seg.', 'Ikke len kroppsvekta over stanga.'] },
  hoftehev: { n: 'Hoftehev', sted: 'Matte', m: 'Sete og baksiden av lårene', g: ['Ligg på ryggen med bøyde knær og føttene i gulvet.', 'Stram magen og setet.', 'Løft hoftene til kroppen er rett fra skuldre til knær.', 'Hold ett sekund øverst, og senk rolig.'], f: ['Ikke svai i korsryggen.', 'For lett? Ta ett bein om gangen.'] },
  planke: { n: 'Planke', sted: 'Matte', m: 'Mage og kjerne', tid: 1, bytt: 'kneplanke', g: ['Støtt deg på underarmene, med albuene rett under skuldrene.', 'Hold kroppen rett som en planke fra hode til hæl.', 'Stram magen og setet, og pust rolig.'], f: ['Ikke la hoftene synke ned.', 'For tungt? Ha knærne i gulvet.'] },
  sideplanke: { n: 'Sideplanke', sted: 'Matte', m: 'Siden av magen', tid: 1, side: 1, bytt: 'kneplanke', g: ['Ligg på siden med albuen rett under skulderen.', 'Løft hoftene til kroppen er rett.', 'Hold tiden ut, og bytt side.'], f: ['Ikke la hoftene synke ned eller falle bakover.', 'For tungt? Bøy knærne og støtt deg på det nederste.'] },
  utfall: { n: 'Utfall bakover', sted: 'Matte, uten vekt', m: 'Lår, sete og balanse', side: 1, g: ['Stå rett opp og ned med hendene på hoftene.', 'Ta et langt steg bakover, og senk kneet mot matta.', 'Press deg opp med det fremste beinet.', 'Ta alle på ett bein før du bytter.'], f: ['Hold overkroppen rett.', 'Støtt deg til en vegg hvis balansen er dårlig.'] },
  stolkneboy: { n: 'Knebøy til stol', sted: 'Stødig stol', m: 'Lår og sete', g: ['Stå foran en stødig stol med føttene i skulderbredde.', 'Strekk armene fram, og stram magen.', 'Sett deg rolig bakover til du så vidt kjenner stolen.', 'Press deg opp igjen gjennom hælene.'], f: ['Sett stolen inntil en vegg så den ikke sklir.', 'For tungt? Sett deg helt ned mellom hver gang.'] },
  stegopp: { n: 'Steg opp', sted: 'Trapp eller lav kasse', m: 'Lår og sete', side: 1, g: ['Stå foran et trappetrinn eller en lav, stødig kasse.', 'Sett hele den ene foten opp på trinnet.', 'Press deg opp med det beinet, og sett den andre foten ved siden av.', 'Gå rolig ned igjen. Ta alle på ett bein før du bytter.'], f: ['Hold i et rekkverk hvis du trenger støtte.', 'Kneet skal peke samme vei som tærne.'] },
  sidebein: { n: 'Beinløft på siden', sted: 'Matte', m: 'Hofter og sete', side: 1, g: ['Ligg på siden med hodet på armen og beina strake.', 'Legg den andre hånda i gulvet foran deg.', 'Løft det øverste beinet rolig.', 'Senk sakte uten å hvile helt nede.'], f: ['Hold hoftene rett over hverandre.', 'Løft bare så høyt at kroppen ligger i ro.'] },
  fuglehund: { n: 'Diagonalløft', sted: 'Matte', m: 'Mage, rygg og sete', side: 1, g: ['Stå på alle fire med hendene under skuldrene og knærne under hoftene.', 'Strekk høyre arm fram og venstre bein bak.', 'Hold ett sekund med rett rygg.', 'Gå rolig tilbake, og bytt side.'], f: ['Ikke svai i ryggen.', 'For vanskelig? Løft bare beinet.'] },
  kneplanke: { n: 'Planke på knærne', sted: 'Matte', m: 'Mage og kjerne', tid: 1, bytt: 'planke', g: ['Støtt deg på underarmene og knærne.', 'Hold kroppen rett fra hode til knær.', 'Stram magen og setet, og pust rolig.'], f: ['Ikke la hoftene synke ned.', 'Ta pause når du ikke klarer å holde ryggen rett.'] },
  armloft: { n: 'Armløft på magen', sted: 'Matte', m: 'Øvre del av ryggen og baksiden av skuldrene', g: ['Ligg på magen med panna mot matta. Ha lett bøyde albuer og hendene litt foran hodet.', 'Trekk skulderbladene rolig sammen og ned.', 'Løft armer og hender noen centimeter fra gulvet.', 'Hold to sekunder, og senk sakte.'], f: ['Se ned i matta hele tiden, så nakken er lang.', 'Løftet er lite. Du skal kjenne det mellom skulderbladene, ikke i korsryggen.'] },
  vegg: { n: 'Armglid mot vegg', sted: 'Vegg', m: 'Skuldre og øvre del av ryggen', g: ['Stå med ryggen mot veggen og føttene et lite steg ut.', 'Legg armene mot veggen med bøyde albuer, som om du sier «hender opp».', 'La armene gli rolig oppover så langt det er behagelig.', 'Trekk albuene ned igjen, og klem skulderbladene lett sammen.'], f: ['Når ikke hendene helt inn til veggen, er det helt greit.', 'Hold magen lett stram, så du ikke svaier.'] },
  apner: { n: 'Rolig brysttøying', sted: 'Døråpning', m: 'Tøyer bryst og forsiden av skuldrene', tid: 1, g: ['Stå i en døråpning med underarmene mot karmen og albuene litt under skulderhøyde.', 'Ta et lite steg fram til det strekker lett over brystet.', 'Pust rolig, og senk skuldrene.'], f: ['Det skal strekke, ikke gjøre vondt.', 'Prikker det i fingrene, senker du albuene eller stopper.'] },
  knipligg: { n: 'Bekkenbunn, liggende', sted: 'Seng eller matte', m: 'Musklene i bunnen av bekkenet', tid: 1, bb: 1, g: ['Ligg på ryggen med bøyde knær og føttene i underlaget.', 'Knip rundt endetarmen, skjeden og urinrøret, og løft innover og opp.', 'Hold mens klokka går. Pust rolig hele tiden.', 'Slipp helt av i pausen. Det er like viktig som selve knipet.'], f: ['Mage, lår og sete skal være avslappet.', 'Ikke øv mens du later vannet.', 'Gjør det vondt, eller klarer du ikke å slippe av, stopper du og spør lege eller fysioterapeut.'] },
  knipsitt: { n: 'Bekkenbunn, sittende', sted: 'Stol', m: 'Musklene i bunnen av bekkenet', tid: 1, bb: 1, g: ['Sitt rett på en fast stol med føttene i gulvet.', 'Knip rundt endetarmen, skjeden og urinrøret, og løft innover og opp.', 'Hold mens klokka går. Pust rolig hele tiden.', 'Slipp helt av i pausen. Det er like viktig som selve knipet.'], f: ['Mage, lår og sete skal være avslappet.', 'Ikke øv mens du later vannet.', 'Gjør det vondt, eller klarer du ikke å slippe av, stopper du og spør lege eller fysioterapeut.'] },
  romaskin: { n: 'Romaskin', sted: 'Sur-Plus R200', m: 'Kondisjon og hele kroppen', kond: 1, g: ['Spenn fast føttene, og ta tak i håndtaket med strake armer.', 'Skyv fra med beina først.', 'Len deg litt bakover, og trekk håndtaket mot magen.', 'Tilbake: armene fram, så overkroppen, og til slutt bøyer du knærne.'], f: ['Sitt høyt med brystet fram, og la skuldrene være senket. Kraften kommer fra beina.', 'Bruk nivå 2–3 til oppvarming, 4 i jevnt tempo og 4–6 i intervaller.', '20–24 tak i minuttet i jevnt tempo, 24–28 i intervaller.'] },
  gatur: { n: 'Rask gåtur', sted: 'Ute', m: 'Kondisjon, lår og legger', kond: 1, g: ['Gå rolig de første og siste 5 minuttene.', 'Gå så fort at du puster tydelig mer enn vanlig.', 'Du skal fortsatt kunne snakke i korte setninger.', 'Se framover, senk skuldrene og la armene svinge fritt. Velg gjerne en rute med bakker.'], f: ['Bruk refleks og hodelykt når det er mørkt.', 'Bruk brodder når det er glatt.'] }
};
const HOVED = ['bryst', 'roing', 'nedtrekk', 'kneboy'];
const FASER = [[1, 2, 'Kom i gang', 'Én hjemmeøkt og én gåtur i uka. Øktene er korte, og de skal kjennes overkommelige.'], [3, 8, 'Finn rytmen', 'Tre økter i uka: to hjemme og én tur ute. Nå begynner du å merke forskjell.'], [9, 16, 'Sterkere', 'Litt mer vekt og flere runder. Beina, setet, magen og ryggen får mest.'], [17, 24, 'I flyt', 'Lengre turer og raskere intervaller. Nå er trening blitt en vane.']];
const LETT = [8, 12, 16, 20];
const fase = w => w <= 2 ? 0 : w <= 8 ? 1 : w <= 16 ? 2 : 3;
const GA = [20, 25, 30, 30, 35, 35, 40, 30, 40, 45, 45, 35, 50, 50, 55, 40, 55, 60, 60, 45, 60, 65, 70, 70];
const NAVN = { H: 'Hjemmeøkt', G: 'Rask gåtur', A: 'Økt A', B: 'Økt B', P: 'Bekkenbunn' };
const FIGUR = { H: 'stolkneboy', G: 'gatur', A: 'nedtrekk', B: 'utfall' };
const okter = w => w <= 2 ? ['H', 'G'] : ['A', 'B', 'G'];
const ANTALL = 70; // 2 uker × 2 økter + 22 uker × 3 økter
const VANER = [
  ['Ha en full vannflaske klar hver dag', 'Det gjør det lettere å la brusen stå til helga. Prøv gjerne vann med kullsyre, sitron eller bær.'],
  ['Velg to godteridager i uka', 'Da kan du kose deg helt uten dårlig samvittighet, og de andre dagene blir enklere.'],
  ['Reis deg og strekk deg en gang i timen', 'Strekk armene over hodet, rull skuldrene bakover fem ganger og pust dypt. Det gir ny energi når du har sittet lenge.'],
  ['Ta med protein til frokost', 'Egg, skyr, cottage cheese eller makrell i tomat holder deg mett lenger.'],
  ['Fyll halve middagstallerkenen med grønnsaker', 'Du blir mett, og kan fortsatt spise den samme maten som de andre.'],
  ['Gå 15 minutter etter middag', 'Rolig tempo er fint. Ta gjerne med deg noen.'],
  ['Legg bort telefonen 30 minutter før leggetid', 'God søvn gir mer overskudd og mindre lyst på søtt.'],
  ['Ha frukt eller bær klart til kveldskosen', 'Det er lettere å velge når det allerede står framme.'],
  ['Spis noe hver tredje eller fjerde time', 'Da blir du ikke så sulten at godteskapet vinner.'],
  ['Gå eller ta trappa når du kan', 'Små turer gjennom dagen teller også.'],
  ['Planlegg tre middager for uka', 'Det gjør travle dager enklere.'],
  ['Hold fast ved den vanen som hjalp deg mest', 'Bla tilbake og velg den du likte best.']];
const KNIPMAAL = [1, 2, 3, 3]; // Bekkenbunn: ganger per dag. Trappes opp til 3 serier med 8–12 knip à 6–8 sekunder.
const vaneI = w => Math.floor((w - 1) / 2) % VANER.length;

function dose(id, w) {
  const f = fase(w), l = LETT.includes(w) ? 1 : 0;
  if (id === 'apner') return { sett: f < 2 ? 1 : 2, lo: 20, hi: 30 };
  if (OV[id].tid) { const [lo, hi] = [[10, 15], [15, 20], [20, 30], [30, 40]][f]; return { sett: Math.max(1, [2, 2, 3, 3][f] - l), lo, hi }; }
  if (f === 0) return { sett: 2, lo: 8, hi: 10 };
  if (HOVED.includes(id)) return { sett: [0, 2, 3, 3][f] - l, lo: [0, 10, 10, 8][f], hi: 12 };
  return { sett: [0, 2, 3, 3][f] - l, lo: OV[id].side ? 8 : 10, hi: [0, 12, 12, 15][f] };
}
function rodel(key, w, kort) {
  const f = fase(w), l = LETT.includes(w), s = [], legg = (n, min, hardt) => s.push({ n, sek: Math.round(min * 60), hardt });
  if (kort || key === 'H') { legg('Rolig, jevnt tempo, nivå 3', 5, 1); return s; }
  if (key === 'A') { legg('Jevnt tempo, nivå 3–4', l ? 6 : [0, 8, 10, 12][f], 1); legg('Rolig avslutning, nivå 2', 2); }
  if (key === 'B') { const [n, m, p] = [0, [6, .5, 1], [6, 1, 1], [5, 2, 1]][f], ant = l ? Math.ceil(n / 2) : n; for (let i = 1; i <= ant; i++) { legg(`Raskere, drag ${i} av ${ant}`, m, 1); legg('Rolig', p); } legg('Rolig avslutning, nivå 2', 2); }
  return s;
}
const gaTekst = w => { const f = fase(w), n = LETT.includes(w) ? 2 : 4; return f === 0 ? 'Gå i ditt eget tempo, men så fort at du blir varm.' : f === 1 ? 'Raskt tempo der du fortsatt kan prate. Gjerne med musikk eller selskap.' : f === 2 ? `Legg inn ${n} × 2 minutter ekstra fort underveis.` : `Legg inn ${n} × 3 minutter fort, gjerne i motbakke.`; };

// Lager økta som en rekke enkle steg: ett steg = én runde av én øvelse.
function lagSteg(key, w, kort, bytte = {}) {
  const b = id => bytte[id] || id, ut = [], f = fase(w);
  if (key === 'G') return [{ t: 'tid', ex: 'gatur', del: [{ n: 'Gåtur', sek: GA[w - 1] * 60, hardt: 1 }], spor: 'km', info: gaTekst(w) }];
  if (key === 'P') {
    const knip = [5, 6, 7, 8][f], n = [8, 8, 10, 12][f], del = [{ n: 'Finn stillingen, og pust rolig', sek: 15 }];
    for (let i = 1; i <= n; i++) del.push({ n: `Knip ${i} av ${n}`, sek: knip, hardt: 1 }, { n: 'Slipp helt av', sek: 10 });
    del.push({ n: 'Slipp av, og pust ned i magen', sek: 20 });
    return [{ t: 'tid', ex: f < 2 ? 'knipligg' : 'knipsitt', del }];
  }
  ut.push({ t: 'tid', ex: 'romaskin', opp: 1, del: [{ n: 'Rolig oppvarming, nivå 2', sek: 300 }] });
  const grupper = key === 'H' ? [['stolkneboy'], ['roing'], ['hoftehev'], ['vegg']]
    : key === 'A' ? [[f < 2 ? 'stolkneboy' : 'kneboy', 'bryst'], ['nedtrekk', 'hoftehev'], ['fuglehund', f < 2 ? 'kneplanke' : 'planke'], ['vegg']]
      : [[f < 2 ? 'stegopp' : 'utfall', 'roing'], ['sidebein', 'armloft'], ['triceps', f < 2 ? 'kneplanke' : 'sideplanke'], ['apner']];
  for (const g of kort && key !== 'H' ? grupper.slice(0, 2) : grupper) {
    const d = g.map(b).map(ex => ({ ex, ...dose(ex, w) }));
    if (kort) d.forEach(x => x.sett = Math.min(2, x.sett));
    for (let r = 1; r <= Math.max(...d.map(x => x.sett)); r++) for (const x of d) if (r <= x.sett) ut.push({ t: 'sett', ex: x.ex, r, av: x.sett, lo: x.lo, hi: x.hi, pause: g.length > 1 ? 45 : 60 });
  }
  ut.push({ t: 'tid', ex: 'romaskin', del: rodel(key, w, kort), spor: 'm' });
  return ut;
}
function varighet(key, w, kort) {
  let s = 0; for (const x of lagSteg(key, w, kort)) s += x.t === 'tid' ? x.del.reduce((a, d) => a + d.sek, 0) : 55 + x.pause * .9;
  return Math.round(s / 300) * 5;
}

// Frivillig ekstra for den som vil litt mer. Én per uke.
const BONUS = ['Gå en ekstra tur på 15 minutter', 'Finn fram treningsklærne kvelden før begge øktene', 'Gå en ekstra tur på 20 minutter', 'Spis grønnsaker til fire middager', 'Slå din egen rekord på romaskina', 'Gå en tur et sted du ikke har vært på lenge', 'Ta trappa hver gang i tre dager', 'Gå 30 minutter ekstra, delt opp som du vil', 'Øk med én plate på én øvelse', 'Gå en ekstra tur på 25 minutter', 'Lag tre middager fra bunnen av', 'Ta med noen på tur', 'Slå din lengste gåtur', 'Gå en ekstra tur på 30 minutter', 'Slå rekorden din i å reise deg fra stol', 'Gå 40 minutter ekstra, delt opp som du vil', 'Øk med én plate på to øvelser', 'Gå en ekstra tur i motbakke', 'Slå din egen rekord på romaskina', 'Gå 45 minutter ekstra, delt opp som du vil', 'Slå din lengste gåtur', 'Gjør alle øktene på dagene du planla', 'Gå en ekstra tur på 40 minutter', 'Prøv en ny aktivitet du har lyst til'];
