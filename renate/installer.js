// Installasjonsside: vises når appen åpnes fra en lenke, ikke når den åpnes fra ikonet.
{
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent, iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const inne = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Snapchat|; wv\)/.test(ua); // åpnet inne i Messenger, Facebook og lignende
  // Lenker som trykkes på i e-post eller andre apper, åpnes ofte i et lite Chrome-vindu der installasjon ikke finnes.
  let vindu = /^android-app:/.test(document.referrer);
  let klar = null, side = null, venter = 0, teller = 0;
  const prikker = '<svg viewBox="0 0 24 24" width="24" height="24" style="vertical-align:-6px" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg>';
  const navn = document.title, erInstallert = () => { try { return localStorage.getItem(navn + '.installert') === '1'; } catch { return false; } };
  const knapp = (id, tekst, lys) => `<button id="${id}" class="kn ${lys ? 'lys' : ''}">${tekst}</button>`;
  const dele = '<svg viewBox="0 0 24 24" width="26" height="26" style="vertical-align:-6px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  const chrome = () => `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;

  function innhold() {
    if (android && inne) return `<p>Trykk på knappen, så åpnes siden i Chrome. Der installerer du appen med ett trykk.</p><a class="kn" style="text-decoration:none" href="${chrome()}">Åpne i Chrome</a><p class="dus">Skjer det ingenting? Trykk på de tre prikkene øverst til høyre, og velg å åpne i nettleseren.</p>`;
    if (iphone && inne) return `<p>Siden må åpnes i Safari før appen kan legges på hjemskjermen.</p><ol><li>Trykk på de tre prikkene i hjørnet av skjermen.</li><li>Velg <b>Åpne i ekstern nettleser</b> eller <b>Åpne i Safari</b>.</li></ol><p class="dus">Finner du ikke valget? Kopier lenken, åpne Safari og lim den inn øverst.</p>${knapp('i-kopi', 'Kopier lenken')}`;
    if (iphone) return `<p>Tre trykk, så ligger appen på hjemskjermen:</p><ol><li>Trykk på <b>Del</b> ${dele}. Ser du den ikke, trykker du først på de tre prikkene.</li><li>Bla ned og velg <b>Legg til på Hjem-skjerm</b>.</li><li>Trykk <b>Legg til</b>.</li></ol><p>Lukk siden etterpå, og åpne appen fra det nye ikonet.</p>`;
    if (klar) return `<p>${venter ? '<b>Nå er telefonen klar.</b> ' : ''}Trykk på knappen og bekreft. Så legger telefonen appen blant de andre appene dine.</p>${knapp('i-inst', 'Installer appen')}`;
    const meny = '<li>Trykk på de tre prikkene ' + prikker + ' øverst til høyre';
    if (android && vindu) return `<p>Siden er åpnet i et lite vindu. Appen må installeres fra selve Chrome. Slik gjør du det:</p>
      <ol style="font-size:19px">${meny}.</li><li>Velg <b>Åpne i Chrome-nettleseren</b>.</li>${meny} en gang til.</li><li>Bla ned, og velg <b>Installer og opprett snarvei</b> eller <b>Legg til på startsiden</b>.</li><li>Trykk <b>Installer</b>.</li></ol>
      ${knapp('i-chrome', 'Jeg er i Chrome nå', 1)}`;
    if (android) return `${venter ? `<p role="status"><b>Telefonen gjør klar installasjonen.</b> Det kan ta et halvt minutt. Bli på denne siden, så kommer knappen <span id="i-tid"></span></p>` : `<p>Trykk på knappen for å installere.</p>${knapp('i-inst', 'Installer appen')}`}
      <h2>${venter ? 'Vil du ikke vente?' : 'Eller gjør det selv'}</h2><ol>${meny}.</li><li>Bla ned, og velg <b>Installer og opprett snarvei</b> eller <b>Legg til på startsiden</b>.</li><li>Trykk <b>Installer</b>.</li></ol>
      <button id="i-kryss" class="lenke">Jeg ser et kryss ✕ øverst til venstre</button>${/SamsungBrowser|Firefox|EdgA|OPR/.test(ua) ? `<a class="kn lys" style="text-decoration:none" href="${chrome()}">Åpne i Chrome</a>` : ''}`;
    return `<p>Appen er laget for telefon. Send denne lenken til telefonen, og åpne den der.</p>${knapp('i-kopi', 'Kopier lenken')}`;
  }
  function tegn(ferdig) {
    if (!side) return;
    const inn = ferdig || (erInstallert() && !klar);
    side.innerHTML = `<div style="max-width:440px;margin:auto;padding:calc(36px + env(safe-area-inset-top)) 20px 40px;display:grid;gap:16px"><img src="ikon-192.png" alt="" width="112" height="112" style="border-radius:26px;margin:auto"><h1 style="text-align:center">${inn ? 'Appen er installert' : navn}</h1>${inn ? '<p>Lukk denne siden, og åpne appen fra ikonet på telefonen.</p><p class="dus">Det kan ta et lite øyeblikk før ikonet dukker opp. Ser du det ikke på startskjermen, finner du det i applisten.</p>' : innhold()}<button id="i-videre" class="lenke" style="margin:auto">Bruk i nettleseren i stedet</button><p id="i-svar" role="status" style="text-align:center"></p></div>`;
  }
  async function trykk(e) {
    const id = e.target.closest('[id]')?.id;
    if (id === 'i-videre') { side.remove(); side = null; document.body.style.overflow = ''; }
    if (id === 'i-chrome' || id === 'i-kryss') { vindu = id === 'i-kryss'; tegn(); side.scrollTo(0, 0); }
    if (id === 'i-kopi') { const s = side.querySelector('#i-svar'); try { await navigator.clipboard.writeText(location.href.split('#')[0]); s.textContent = 'Lenken er kopiert.'; } catch { s.textContent = location.href; } }
    if (id === 'i-inst') {
      if (!klar) { // Chrome slipper først til etter litt tid på siden
        venter = Date.now(); tegn(); clearInterval(teller);
        teller = setInterval(() => { const t = side?.querySelector('#i-tid'), s = Math.ceil(35 - (Date.now() - venter) / 1000); if (!t || klar) return clearInterval(teller); if (s > 0) t.textContent = `om ca. ${s} sekunder.`; else { clearInterval(teller); t.closest('p').innerHTML = '<b>Knappen kom ikke.</b> Bruk punktene under i stedet. Ser du et kryss ✕ øverst til venstre, trykker du på lenken nederst.'; } }, 500);
        return;
      }
      const k = klar; klar = null; k.prompt(); const { outcome } = await k.userChoice; if (outcome !== 'accepted') tegn();
    }
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); klar = e; try { localStorage.removeItem(navn + '.installert'); } catch { } tegn(); });
  addEventListener('appinstalled', () => { try { localStorage.setItem(navn + '.installert', '1'); } catch { } klar = null; tegn(true); });
  if (!app && location.protocol !== 'file:') {
    side = document.createElement('div'); side.id = 'installer';
    side.style.cssText = 'position:fixed;inset:0;z-index:50;overflow:auto;background:var(--bg)';
    document.body.append(side); document.body.style.overflow = 'hidden'; side.addEventListener('click', trykk); tegn();
  }
}
