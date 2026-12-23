import { business as b, services, servicePath } from './content.js';
import { address, escape, num } from './layout.js';
import { icon } from './icons.js';
import { home } from './home.js';

function detail(s, i) {
  const title = s.name + ' in ' + b.city;
  const next = services[(i + 1) % services.length];
  return {
    service: s, path: servicePath(s), title: title + ' | ' + b.name,
    description: title + ' – ' + s.items.slice(0, 2).join(' und ') + '. Jetzt beraten lassen.',
    body: `<section class="section dark detail"><div class="wrap">
      <nav class="crumbs" aria-label="Brotkrumennavigation">
        <a href="/">Startseite</a> / <a href="/#leistungen">Leistungen</a> / ${escape(s.name)}
      </nav>
      <div class="split">
        <div>
          <span class="kicker">Leistung ${num(i+1)} / ${num(services.length)}</span>
          <h1>${escape(s.name)}</h1>
          <p>${s.intro}</p>
          <a class="btn primary" href="/?leistung=${s.slug}#anfrage">Beratung anfragen ${icon('upRight')}</a>
        </div>
        <img src="/images/${s.slug}.webp" width="658" height="388" alt="${s.alt}" fetchpriority="high">
      </div>
    </div></section>
    <section class="section"><div class="wrap split">
      <div>
        <span class="kicker">${b.city}</span><h2>Das bieten wir an.</h2>
        <ul class="checks">${s.items.map(item => `<li>${icon('check')} ${item}</li>`).join('')}</ul>
        <a class="text-link" href="/#kontakt">Kontakt &amp; Anfahrt ${icon('arrow')}</a>
      </div>
      <div><h3>${s.question}</h3><p>${s.answer}</p>
        <h3>Für Ihre Anfrage</h3><p>${s.tip}</p>
      </div>
    </div></section>
    <div class="orange onward"><div class="wrap"><a href="/#leistungen">Alle Leistungen</a>
      <a class="text-link" href="${servicePath(next)}">${escape(next.name)} ${icon('arrow')}</a></div></div>`,
  };
}

export function message(path, title, description, content = '') {
  return {
    path, title: title + ' | Prolack Studio', description, index: false,
    body: `<div class="wrap section prose"><a href="/" class="text-link">← Zur Startseite</a>
      <h1>${escape(title)}</h1><p>${escape(description)}</p>${content}</div>`,
  };
}

const contact = `<p>${b.legal}<br>${address}<br>Deutschland</p>
  <p>Telefon <a href="tel:${b.tel}">${b.phone}</a><br>E-Mail <a href="mailto:${b.email}">${b.email}</a></p>`;

export function pages() {
  return [home(), ...services.map(detail),
    message('/impressum', 'Impressum', 'Anbieter dieser Website', `${contact}
      <h2>Gesellschafter</h2><p>${escape(b.owners)}</p>
      <h2>Bildhinweis</h2><p>Die Fahrzeug- und Werkstattmotive sind KI-generierte Illustrationen. Sie zeigen keine konkreten Kundenaufträge.</p>`),
    message('/datenschutz', 'Datenschutz', 'Informationen zur Verarbeitung Ihrer Daten auf dieser Website', `
      <h2>Verantwortlicher</h2>${contact}
      <h2>Besuch der Website</h2>
      <p>Zur Auslieferung der Seiten verarbeitet der Server technische Angaben wie Ihre IP-Adresse und die angeforderte Adresse. Zum Schutz des Formulars begrenzt die Anwendung die Zahl der Anfragen pro IP-Adresse und speichert die Zähler vorübergehend im Arbeitsspeicher.</p>
      <p>Die Website lädt Schriften und Bilder lokal. Sie setzt keine Analyse-Cookies und verwendet keine Trackingdienste.</p>
      <h2>Anfragen und Fotos</h2>
      <p>Wir verwenden Ihren Namen, Ihre Telefonnummer, gegebenenfalls Ihre E-Mail-Adresse sowie Fahrzeugangaben, Beschreibung und freiwillig hochgeladene Fotos, um Ihre Anfrage zu prüfen und Sie zu kontaktieren. Die Verarbeitung erfolgt zur Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage (Art. 6 Abs. 1 lit. b DSGVO).</p>
      <p>Die Anwendung speichert die Anfragen außerhalb des öffentlich zugänglichen Bereichs. Sie prüft täglich, welche Eingänge älter als 30 Tage sind, und löscht diese. Bitte laden Sie nur für die Beurteilung notwendige Fotos hoch.</p>
      <h2>Externe Links</h2>
      <p>Wenn Sie Google Maps oder WhatsApp über einen Link öffnen, stellen Sie eine Verbindung zum jeweiligen Anbieter her. Für die Nutzung dieser Angebote gelten die Datenschutzhinweise des Anbieters. Sie erreichen uns auch telefonisch.</p>
      <h2>Ihre Rechte</h2>
      <p>Für Fragen zu Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit oder Widerspruch wenden Sie sich bitte an die oben angegebene Adresse. Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren. Die <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu">Datenschutz-Grundverordnung</a> finden Sie bei EUR-Lex.</p>`),
    message('/danke', 'Vielen Dank!', 'Ihre Anfrage ist bei uns eingegangen. Wir melden uns bei Ihnen.'),
  ];
}
