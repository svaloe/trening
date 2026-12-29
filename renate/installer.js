// Installasjonsside: vises når appen åpnes fra en lenke, ikke når den åpnes fra ikonet.
{
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /TreningApp/.test(navigator.userAgent);
  const ua = navigator.userAgent, iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const inne = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Snapchat|; wv\)/.test(ua); // åpnet inne i Messenger, Facebook og lignende
  let klar = null, side = null, lastet = false;
  const fil = /staale/.test(location.pathname) ? 'Trening-Staale.apk' : 'Trening-Renate.apk';
  const navn = document.title, erInstallert = () => { try { return localStorage.getItem(navn + '.installert') === '1'; } catch { return false; } };
  const knapp = (id, tekst, lys) => `<button id="${id}" class="kn ${lys ? 'lys' : ''}">${tekst}</button>`;
  const dele = '<svg viewBox="0 0 24 24" width="26" height="26" style="vertical-align:-6px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  const chrome = () => `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;

  function innhold() {
    if (android && inne) return `<p>Trykk på knappen, så åpnes siden i Chrome. Der laster du ned appen.</p><a class="kn" style="text-decoration:none" href="${chrome()}">Åpne i Chrome</a><p class="dus">Skjer det ingenting? Trykk på de tre prikkene øverst til høyre, og velg å åpne i nettleseren.</p>`;
    if (iphone && inne) return `<p>Siden må åpnes i Safari før appen kan legges på hjemskjermen.</p><ol><li>Trykk på de tre prikkene i hjørnet av skjermen.</li><li>Velg <b>Åpne i ekstern nettleser</b> eller <b>Åpne i Safari</b>.</li></ol><p class="dus">Finner du ikke valget? Kopier lenken, åpne Safari og lim den inn øverst.</p>${knapp('i-kopi', 'Kopier lenken')}`;
    if (iphone) return `<p>Tre trykk, så ligger appen på hjemskjermen:</p><ol><li>Trykk på <b>Del</b> ${dele}. Ser du den ikke, trykker du først på de tre prikkene.</li><li>Bla ned og velg <b>Legg til på Hjem-skjerm</b>.</li><li>Trykk <b>Legg til</b>.</li></ol><p>Lukk siden etterpå, og åpne appen fra det nye ikonet.</p>`;
    if (android && klar && !lastet) return `<p>Trykk på knappen og bekreft. Så legger telefonen appen blant de andre appene dine.</p>${knapp('i-inst', 'Installer appen')}<a class="lenke" style="text-align:center" href="${fil}" download id="i-fil">Virker det ikke? Last ned appen som fil</a>`;
    if (android) return `<a class="kn" style="text-decoration:none" href="${fil}" download id="i-fil">${lastet ? 'Last ned på nytt' : 'Last ned appen'}</a>
      <h2>${lastet ? 'Slik fullfører du' : 'Slik gjør du det'}</h2><ol style="font-size:18px"><li>${lastet ? 'Trykk <b>Åpne</b> i meldingen fra Chrome' : 'Trykk på knappen over, og så <b>Åpne</b> når fila er lastet ned'}. Ser du den ikke, finner du fila i appen <b>Filer</b>, under <b>Nedlastinger</b>.</li><li>Sier telefonen at den ikke kan installere fra denne kilden, trykker du <b>Innstillinger</b> og slår på <b>Tillat fra denne kilden</b>. Gå så tilbake.</li><li>Trykk <b>Installer</b>, og så <b>Åpne</b>.</li></ol>
      <p class="dus">Telefonen kan advare om at appen er ukjent. Det er fordi den ikke kommer fra Google Play. Installer den bare hvis du fikk lenken fra noen du kjenner.</p>`;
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
    if (id === 'i-fil') { lastet = true; setTimeout(() => { tegn(); side.scrollTo(0, 0); }, 600); }
    if (id === 'i-kopi') { const s = side.querySelector('#i-svar'); try { await navigator.clipboard.writeText(location.href.split('#')[0]); s.textContent = 'Lenken er kopiert.'; } catch { s.textContent = location.href; } }
    if (id === 'i-inst') {
      if (!klar) return tegn();
      const k = klar; klar = null; k.prompt(); const { outcome } = await k.userChoice; if (outcome !== 'accepted') tegn();
    }
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); klar = e; try { localStorage.removeItem(navn + '.installert'); } catch { } if (!lastet) tegn(); });
  addEventListener('appinstalled', () => { try { localStorage.setItem(navn + '.installert', '1'); } catch { } klar = null; tegn(true); });
  if (!app && location.protocol !== 'file:') {
    side = document.createElement('div'); side.id = 'installer';
    side.style.cssText = 'position:fixed;inset:0;z-index:50;overflow:auto;background:var(--bg)';
    document.body.append(side); document.body.style.overflow = 'hidden'; side.addEventListener('click', trykk); tegn();
  }
}
