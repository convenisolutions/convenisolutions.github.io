// Menü, alte Sprachlinks und Anfrageformular. Es werden keine Daten gespeichert oder an den Server geschickt.
(() => {
  // Alte Links wie /?lang=vi führen auf die neue Sprachseite
  const old = new URLSearchParams(location.search).get('lang');
  if (location.pathname === '/' && ['en', 'vi', 'tl'].includes(old)) { location.replace('/' + old + '/'); return; }

  const burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  const toggle = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); burger.focus(); } });

  const form = document.getElementById('anfrage');
  if (!form) return;
  const f = form.elements;
  if (location.hash === '#partner') f.who.value = 'b';
  const sync = () => form.querySelectorAll('[data-for]').forEach(el => { el.hidden = el.dataset.for !== f.who.value; });
  form.addEventListener('change', sync); sync();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const label = id => form.querySelector('label[for=' + id + ']').textContent.replace(/ \(.*\)$/, '');
    const text = [...form.querySelectorAll('input:not([type=radio]),select,textarea')]
      .filter(x => x.value.trim() && !x.closest('[hidden]'))
      .map(x => label(x.id) + ': ' + x.value.trim()).join('\n');
    const subject = f.who.value === 'a' ? form.dataset.subjectA : form.dataset.subjectB, enc = encodeURIComponent;
    if (form.dataset.mail && e.submitter && e.submitter.value === 'mail') location.href = 'mailto:' + form.dataset.mail + '?subject=' + enc(subject + ': ' + f.name.value) + '&body=' + enc(text);
    else window.open('https://wa.me/4915239603205?text=' + enc(subject + '\n' + text), '_blank', 'noopener');
  });
})();
