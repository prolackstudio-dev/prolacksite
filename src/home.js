import { business as b, services, servicePath, steps, examples, questions } from './content.js';
import { escape, address, num } from './layout.js';
import { icon } from './icons.js';
import { consultation } from './form.js';

function hero() {
  const benefits = [
    ['award', '25 Jahre Erfahrung', 'im Team'],
    ['spray', 'Moderne', 'Lackiertechnik'],
    ['repair', 'Individuelle', 'Reparaturlösungen'],
    ['users', 'Privat- &amp;', 'Gewerbekunden'],
  ];
  return `<section class="hero" id="home" aria-labelledby="headline">
    <div class="gallery">
      <img class="current" src="/images/lack-1440.webp" width="1942" height="809"
        srcset="/images/lack-960.webp 960w, /images/lack-1440.webp 1440w, /images/lack-1942.webp 1942w"
        sizes="(max-width: 700px) 140vw, (max-width: 1200px) 1320px, 100vw"
        fetchpriority="high" alt="Orangefarbener Sportwagen mit glänzender Lackierung">
      <img data-src="/images/spritzpistole.webp" alt="Auftrag einer feinen Lackschicht mit der Spritzpistole" width="1448" height="539" aria-hidden="true" hidden>
      <img data-src="/images/farbton.webp" alt="Farbabgleich mit Lackmustern am Fahrzeug" width="1448" height="539" aria-hidden="true" hidden>
    </div>
    <div class="wrap hero-inner">
      <div class="copy">
        <a class="location" href="#kontakt">${icon('pin')} Mülheim an der Ruhr</a>
        <h1 id="headline">Autolackierung<br><span>mit Präzision.</span></h1>
        <p>Professionelle Lackier- und Karosseriearbeiten in Mülheim an der Ruhr. Vom kleinen Kratzer bis zur kompletten Instandsetzung.</p>
        <div class="actions">
          <a class="btn primary" href="#anfrage">Kostenlose Beratung ${icon('upRight')}</a>
          <a class="btn outline" href="#termin">${icon('calendar')} Termin anfragen</a>
        </div>
        <p class="timing">${icon('clock')} <span>Ersteinschätzung in <strong>15 Minuten</strong> während der Geschäftszeiten.</span></p>
      </div>
      <div class="controls" role="group" aria-label="Bildergalerie" hidden>
        <span class="count" aria-live="polite" aria-atomic="true"><b>01</b><span class="track"></span>03</span>
        <button type="button" aria-label="Vorheriges Bild" data-move="-1">${icon('arrow')}</button>
        <button type="button" aria-label="Nächstes Bild" data-move="1">${icon('arrow')}</button>
      </div>
    </div>
  </section>
  <div class="benefits"><ul class="wrap">
    ${benefits.map(([symbol, first, last]) => `<li>${icon(symbol)}<span>${first}<br>${last}</span></li>`).join('')}
  </ul></div>`;
}

function catalogue() {
  return `<section id="leistungen" class="section"><div class="wrap">
    <div class="section-head">
      <div><span class="kicker">Unsere Leistungen</span><h2>Für jedes Fahrzeug.<br>Für jeden Schaden.</h2></div>
      <p>Wir verbinden handwerkliches Können mit moderner Technik. Je nach Schaden und Zustand Ihres Fahrzeugs wählen wir gemeinsam die passende Reparaturmethode.</p>
    </div>
    <div class="cards">
      ${services.map((s, i) => `<article id="${s.id}" class="card">
        <a href="${servicePath(s)}">
          <div class="picture"><img loading="lazy" decoding="async" src="/images/${s.slug}.webp" width="658" height="388" alt="${s.alt}"></div>
          <div class="card-title"><span>${num(i+1)}</span><h3>${escape(s.name)}</h3>${icon('upRight')}</div>
        </a>
        <p>${escape(s.intro)}</p>
      </article>`).join('')}
    </div>
  </div></section>`;
}

function processAndExamples() {
  return `<section class="section dark" id="ablauf"><div class="wrap">
    <span class="kicker">So funktioniert es</span><h2>Von der Anfrage bis zur Übergabe.</h2>
    <ol class="steps">${steps.map(([title, text], i) => `<li>
      <span>${num(i+1)}</span><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
  </div></section>
  <section class="section" id="arbeiten"><div class="wrap">
    <div class="section-head">
      <div><span class="kicker">Referenzen</span><h2>Aus unserer Werkstatt.</h2></div>
      <a href="${b.maps}" class="text-link">Kundenstimmen auf Google Maps ${icon('upRight')}</a>
    </div>
    <div class="cases">
      ${examples.map(([id, type, car, panel, description]) => `<a class="case" href="${servicePath(services.find(s => s.id === id))}">
        <div><small>${escape(type)}</small><h3>${car} · ${panel}</h3></div>
        <p>${description}</p>${icon('upRight')}</a>`).join('')}
    </div>
  </div></section>
  <section class="section orange" id="gewerbe"><div class="wrap split">
    <div><span class="kicker">Für Unternehmen &amp; Fuhrparks</span><h2>Ihr Fuhrpark.<br>Unser Handwerk.</h2></div>
    <div><p>Ob einzelner Transporter oder mehrere Firmenfahrzeuge – wir stimmen Karosseriearbeiten, Lackierung, Teileaustausch und Termine auf die Bedürfnisse Ihres Betriebs ab.</p>
      <a class="btn solid" href="mailto:${b.email}?subject=Gewerbekundenanfrage">Zusammenarbeit anfragen ${icon('upRight')}</a>
    </div>
  </div></section>`;
}

function about() {
  return `<section class="section dark" id="team"><div class="wrap split">
    <div class="sample"><img src="/images/farbton.webp" alt="Farbfächer beim Abgleich mit dem Fahrzeuglack" loading="lazy" width="1448" height="539"></div>
    <div><span class="kicker">Über uns</span><h2>Deutsche Gründlichkeit bis zum letzten Schliff.</h2>
      <p>Prolack Studio ist eine inhabergeführte Autolackiererei und Karosseriewerkstatt in Mülheim an der Ruhr. Unser Team verbindet langjährige Erfahrung mit moderner Ausstattung und einem Blick fürs Detail.</p>
      <p>Vom Farbmischsystem über die Lackierkabine bis zum Korrosionsschutz mit Waxoyl stimmen wir Materialien und Technik auf Ihr Fahrzeug ab.</p>
      <p class="owners"><strong>${escape(b.owners)}</strong><br>Gesellschafter · ${b.legal}</p>
    </div>
  </div></section>
  <section class="section" id="faq"><div class="wrap faq">
    <div><span class="kicker">Häufige Fragen</span><h2>Gut zu wissen.</h2>
      <p>Ihre Frage ist nicht dabei?</p><a class="text-link" href="#kontakt">Kontakt aufnehmen ${icon('arrow')}</a>
    </div>
    <div>${questions.map(([q, a], i) => `<details><summary><small>${num(i+1)}</small>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div></section>`;
}

function contact() {
  return `<section class="section pale" id="kontakt"><div class="wrap split">
    <div><span class="kicker">Unser Standort</span><h2>Mitten im Ruhrgebiet.</h2>
      <p>Für Kunden aus Mülheim, Duisburg, Essen, Oberhausen und Umgebung.</p>
      <a class="btn solid" href="${b.maps}">Anfahrt planen ${icon('upRight')}</a>
    </div>
    <address>
      <a href="${b.maps}">${icon('pin')}<span><strong>${b.legal}</strong><br>${address}</span></a>
      <a href="tel:${b.tel}">${icon('phone')} ${b.phone}</a>
      <a href="mailto:${b.email}">${icon('mail')} ${b.email}</a>
    </address>
  </div></section>
  <section class="section orange" id="termin"><div class="wrap section-head">
    <div><span class="kicker">Persönliche Beratung</span><h2>Termin anfragen.</h2>
      <p>Fragen Sie Ihren Wunschtermin direkt bei uns an.</p></div>
    <a class="btn solid" href="${b.whatsapp}?text=${encodeURIComponent('Hallo, ich möchte einen Termin anfragen.')}">Termin per WhatsApp ${icon('upRight')}</a>
  </div></section>`;
}

export function home() {
  return {
    path: '/',
    title: 'Autolackierung & Karosserie in Mülheim an der Ruhr | Prolack Studio',
    description: 'Prolack Studio in Mülheim an der Ruhr – Autolackierung, Smart Repair, Karosseriearbeiten und Korrosionsschutz. Kostenlose Ersteinschätzung mit Fotos anfragen.',
    body: hero() + catalogue() + processAndExamples() + consultation() + about() + contact(),
  };
}
