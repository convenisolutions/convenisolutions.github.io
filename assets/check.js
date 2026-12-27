// Stellen-Check: zeigt sofort, welcher Weg für eine Stelle offen ist. Es werden keine Daten gespeichert.
(() => {
  const form = document.getElementById('check');
  if (!form) return;
  const $ = id => document.getElementById(id), f = form.elements;
  const WOCHEN = 14; // obere Grenze aus "8 bis 14 Wochen ab vollständigen Unterlagen"

  /* Wie viele Monate vor dem Start sollte ein Betrieb mit euch sprechen?
     art ist 'ausbildung' oder 'fachkraft'. Rückgabe: Zahl in Monaten.
     Solange null zurückkommt, fehlt die Zeile "Erstgespräch" im Ergebnis. */
  function vorlaufMonate(art) {
    // TODO(human)
    return null;
  }

  const monat = d => d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  const teil = d => (d.getDate() <= 10 ? 'Anfang ' : d.getDate() <= 20 ? 'Mitte ' : 'Ende ') + monat(d);

  // Die nächsten 18 Monate; vorgewählt ist der nächste September, für den die Zeit noch reicht
  const heute = new Date();
  let vorwahl = null;
  for (let i = 2; i < 20; i++) {
    const d = new Date(heute.getFullYear(), heute.getMonth() + i, 1);
    f.start.add(new Option(monat(d), d.getFullYear() + '-' + d.getMonth()));
    if (vorwahl === null && d.getMonth() === 8 && i >= 6) vorwahl = i - 2;
  }
  f.start.selectedIndex = vorwahl === null ? 6 : vorwahl;

  function zeigen() {
    const o = f.beruf.selectedOptions[0], art = f.art.value, jahre = o.dataset.jahre;
    const [j, m] = f.start.value.split('-').map(Number), start = new Date(j, m, 1);
    const frist = new Date(j, m, 1 - WOCHEN * 7), fakten = [];
    let titel, text;

    if (art === 'helfer') {
      titel = 'Dafür gibt es in der Regel kein Visum.';
      text = 'Für Stellen ohne Berufsabschluss können wir aus Vietnam und von den Philippinen meist niemanden vermitteln. Prüfen Sie, ob ein Ausbildungsplatz für Sie infrage kommt.';
      fakten.push(['Alternative', 'Ausbildung: Dafür ist kein Berufsabschluss nötig.']);
    } else {
      const azubi = art === 'ausbildung';
      titel = azubi ? 'Eine Ausbildung ist möglich.' : 'Möglich, wenn der Abschluss anerkannt wird.';
      text = azubi ? 'Kandidaten brauchen keinen Berufsabschluss. Das macht den Weg meist einfacher als bei Fachkräften.'
        : 'Die Anerkennung kostet zusätzliche Zeit. Wenn Sie selbst ausbilden können, ist ein Azubi oft der einfachere Weg.';
      if (azubi && o.value === 'andere') text = 'Voraussetzung ist ein qualifizierter Ausbildungsberuf. ' + text;
      fakten.push(['Visum', azubi ? '§ 16a AufenthG, Berufsausbildung' : '§ 18a oder § 18b AufenthG']);
      fakten.push(['Deutsch', azubi ? 'In der Regel B1 vor der Einreise' : 'B1 oder B2 vor der Einreise']);
      if (azubi && jahre) fakten.push(['Ausbildungszeit', jahre + ' Jahre in Ihrem Betrieb']);
      if (!azubi && o.value === 'fahrer') fakten.push(['Führerschein', 'Klären wir, bevor wir Kandidaten vorschlagen']);
      const v = vorlaufMonate(art);
      if (typeof v === 'number') {
        const bis = new Date(j, m - v, 1);
        fakten.push(['Erstgespräch', bis <= heute ? 'Am besten jetzt' : 'Am besten bis ' + monat(bis)]);
      }
      fakten.push(['Unterlagen', frist <= heute ? 'Für ' + monat(start) + ' wird es sehr knapp. Wählen Sie besser einen späteren Start.' : 'Vollständig bis spätestens ' + teil(frist) + ', besser früher']);
    }
    $('c-titel').textContent = titel;
    $('c-text').textContent = text;
    $('c-fakten').replaceChildren(...fakten.map(([a, b]) => {
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = a; dd.textContent = b; div.append(dt, dd); return div;
    }));
    $('c-wa').href = 'https://wa.me/4915239603205?text=' + encodeURIComponent(
      art === 'helfer' ? 'Guten Tag, wir suchen eine Aushilfe (' + o.text + '). Käme für uns auch ein Ausbildungsplatz infrage?' :
      'Guten Tag, wir suchen: ' + o.text + ' (' + f.art.selectedOptions[0].text + '), Start ' + monat(start) + '. Können Sie uns Kandidaten vorstellen?');
  }
  form.addEventListener('change', zeigen);
  form.addEventListener('submit', e => e.preventDefault());
  zeigen();
  $('stellen-check').hidden = false;
})();
