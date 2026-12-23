'use strict';

const menu = document.querySelector('.menu');
const mast = document.querySelector('.mast');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  mast.classList.toggle('open', open);
}
menu.hidden = false;
mast.classList.add('enhanced');
menu.addEventListener('click', () => setMenu(!mast.classList.contains('open')));
document.addEventListener('click', event => {
  if (!mast.contains(event.target) || event.target.closest('a')) setMenu(false);
});
mast.addEventListener('focusout', event => {
  if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width: 1051px)').addEventListener('change', () => setMenu(false));

function setupGallery(controls) {
  const images = Array.from(document.querySelectorAll('.gallery img'));
  let current = 0;
  let desired = 0;
  async function move(amount) {
    desired = (desired + amount + images.length) % images.length;
    const target = desired;
    const next = images[target];
    if (!next.hasAttribute('src')) next.src = next.dataset.src;
    try {
      await next.decode();
    } catch {
      desired = current;
      return;
    }
    if (desired !== target || current === target) return;
    const last = images[current];
    last.classList.remove('current');
    last.setAttribute('aria-hidden', 'true');
    next.hidden = false;
    next.removeAttribute('aria-hidden');
    requestAnimationFrame(() => next.classList.add('current'));
    current = target;
    controls.dataset.index = String(current);
    controls.querySelector('b').textContent = String(current + 1).padStart(2, '0');
    controls.querySelector('.count').setAttribute('aria-label', `Bild ${current + 1} von 3. ${next.alt}`);
  }
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => move(Number(button.dataset.move)));
  }
  controls.hidden = false;
}

function setupRequest(form) {
  const steps = [...form.querySelectorAll('fieldset')];
  const progress = form.querySelector('.progress');
  const review = form.querySelector('#review');
  const back = form.querySelector('#back');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('#status');
  const fields = form.elements;
  const photos = fields.namedItem('photos');
  const service = fields.namedItem('service');
  const requested = new URLSearchParams(location.search).get('leistung');
  const match = [...service.options].find(option => option.dataset.slug === requested);
  if (match) service.value = match.value;
  let active = 0;
  let pending = false;
  form.noValidate = true;
  progress.hidden = false;

  function summarize() {
    review.replaceChildren();
    const entries = [
      ['Name', 'name'], ['Telefon', 'phone'], ['E-Mail', 'email'], ['Fahrzeug', 'car'],
      ['Leistung', 'service'], ['Beschreibung', 'message'], ['Fotos', 'photos'],
    ];
    for (const [label, key] of entries) {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      const value = key === 'photos' ? [...photos.files].map(f => f.name).join(', ') : fields.namedItem(key).value.trim();
      dd.textContent = value || '–';
      review.append(dt, dd);
    }
  }

  function show(step, focus = true) {
    active = step;
    steps.forEach((fieldset, i) => {
      fieldset.hidden = step !== i;
      const item = progress.children[i];
      if (step === i) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    status.textContent = '';
    if (step === 2) summarize();
    back.hidden = step === 0;
    submit.querySelector('span').textContent = step === 2 ? 'Anfrage senden' : 'Weiter';
    if (focus) {
      const legend = steps[step].querySelector('legend');
      legend.tabIndex = -1;
      legend.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'nearest' });
    }
  }

  function validStep(step) {
    for (const input of steps[step].elements) {
      let error = '';
      if (input.required && !input.value.trim()) error = 'Bitte füllen Sie dieses Feld aus.';
      else if (input.type === 'tel' && (!/^\+?[0-9 ()./-]+$/.test(input.value.trim()) ||
        input.value.replace(/\D/g, '').length < 6)) error = 'Bitte prüfen Sie Ihre Telefonnummer.';
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        error = 'Bitte prüfen Sie Ihre E-Mail-Adresse.';
      } else if (input === photos) {
        const files = Array.from(input.files);
        if (files.length > 4 || files.some(f => f.size > 5 * 1024 * 1024)) error = 'Maximal 4 Bilder mit je 5 MB sind möglich.';
        else if (files.some(f => !['image/png', 'image/jpeg', 'image/webp'].includes(f.type))) error = 'Bitte wählen Sie JPEG, PNG oder WebP.';
      }
      input.setCustomValidity(error);
      if (!input.checkValidity()) {
        if (step !== active) show(step);
        input.reportValidity();
        return false;
      }
    }
    return true;
  }

  form.addEventListener('input', event => event.target.setCustomValidity?.(''));
  back.addEventListener('click', () => { if (!pending) show(active - 1); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    if (active < 2) {
      if (validStep(active)) show(active + 1);
      return;
    }
    if (!validStep(0) || !validStep(1)) return;
    pending = back.disabled = submit.disabled = true;
    status.textContent = 'Anfrage wird gesendet …';
    try {
      const result = await fetch(form.action, {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form),
      });
      const data = await result.json();
      if (result.status !== 201 || !data.id) {
        status.textContent = data.error || 'Anfrage nicht gespeichert. Bitte versuchen Sie es erneut.';
        return;
      }
      form.reset();
      review.replaceChildren();
      progress.hidden = steps[2].hidden = submit.hidden = back.hidden = true;
      status.className = 'success';
      status.textContent = `Vielen Dank! Ihre Anfrage ist bei uns eingegangen. Wir melden uns bei Ihnen. Ihre Referenz: ${data.id}`;
    } catch {
      status.textContent = 'Eingang nicht bestätigt. Bitte prüfen Sie Ihre Verbindung oder rufen Sie uns an.';
    } finally {
      pending = back.disabled = submit.disabled = false;
      status.focus();
    }
  });
  show(0, false);
}

const gallery = document.querySelector('.controls');
if (gallery) setupGallery(gallery);
const request = document.querySelector('#request');
if (request) setupRequest(request);
