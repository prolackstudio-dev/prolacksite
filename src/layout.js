import { business as b, services, servicePath } from './content.js';
import { icon } from './icons.js';

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
export const num = n => String(n).padStart(2, '0');
export const address = `${b.street}<br>${b.postcode} ${b.city}`;
const logo = `<a class="brand" href="/" aria-label="Prolack Studio – Startseite">
  <img src="/images/logo.webp" alt="Prolack Studio" width="259" height="260"></a>`;
const nav = [['leistungen','Leistungen'], ['ablauf','Ablauf'], ['arbeiten','Referenzen'],
  ['gewerbe','Gewerbekunden'], ['team','Über uns'], ['kontakt','Kontakt']];

function header() {
  return `<a href="#main" class="skip">Zum Inhalt</a>
    <header class="mast"><div class="wrap mast-inner">
      ${logo}
      <button class="menu" aria-label="Menü öffnen" aria-expanded="false" aria-controls="nav" hidden>${icon('menu')}${icon('close')}</button>
      <nav id="nav" aria-label="Hauptnavigation">
        ${nav.map(([key, name]) => `<a href="/#${key}">${name}</a>`).join('')}
      </nav>
      <a class="phone" href="tel:${b.tel}" aria-label="Anrufen ${b.phone}">${icon('phone')}<span>${b.phone}</span></a>
      <a class="btn primary header-cta" href="/#anfrage">Schaden anfragen ${icon('upRight')}</a>
    </div></header>`;
}

function footer() {
  return `<footer class="dark"><div class="wrap">
    <div class="footer-grid">
      <div>${logo}<p>${b.legal}<br>${address}</p>
        <a href="tel:${b.tel}">${b.phone}</a><a href="mailto:${b.email}">${b.email}</a>
      </div>
      <div><h3>Leistungen</h3>
        ${services.map(s => `<a href="${servicePath(s)}">${escape(s.name)}</a>`).join('')}
      </div>
      <div><h3>Direkt zu</h3>
        <a href="/#anfrage">Online-Beratung</a><a href="/#termin">Termin anfragen</a>
        <a href="/#gewerbe">Gewerbekunden</a><a href="/#faq">Häufige Fragen</a>
        <a href="/#kontakt">Kontakt</a><a href="${b.maps}">Google Maps ${icon('upRight')}</a>
      </div>
    </div>
    <div class="legal"><span>© ${new Date().getFullYear()} ${b.legal}</span>
      <a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutz</a>
    </div>
  </div></footer>`;
}

function structuredData(origin, path, service) {
  const orgId = origin + '/#werkstatt';
  const workshop = {
    '@type': 'AutoBodyShop', '@id': orgId, name: b.name, legalName: b.legal,
    url: origin + '/', logo: origin + '/images/logo.webp', image: origin + '/images/social.jpg',
    telephone: b.tel, email: b.email, hasMap: b.maps,
    address: { '@type': 'PostalAddress', streetAddress: b.street, postalCode: b.postcode,
      addressLocality: b.city, addressRegion: 'Nordrhein-Westfalen', addressCountry: 'DE' },
    areaServed: [b.city, 'Essen', 'Duisburg', 'Oberhausen'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Leistungen',
      itemListElement: services.map(s => ({ '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name, url: origin + servicePath(s) } })) },
  };
  const graph = [workshop];
  if (service) {
    graph.push({ '@type': 'Service', name: service.name, serviceType: service.name,
      url: origin + path, provider: { '@id': orgId }, description: service.intro,
      areaServed: workshop.areaServed, image: origin + '/images/' + service.slug + '.webp' });
    graph.push({ '@type': 'BreadcrumbList', itemListElement:
      [['Startseite', '/'], ['Leistungen', '/#leistungen'], [service.name, path]]
        .map(([name, url], index) => ({ '@type': 'ListItem', name, position: index + 1, item: origin + url })) });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

export function layout(origin, {path, title, description, body, service, index = true}) {
  const url = escape(origin + path);
  const image = escape(origin + (service ? '/images/' + service.slug + '.webp' : '/images/social.jpg'));
  return `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="robots" content="${index ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">
  ${path ? `<link rel="canonical" href="${url}">` : ''}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_DE">
  <meta property="og:site_name" content="${b.name}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${escape(service?.alt ?? 'Orangefarbener Sportwagen unter Studiolicht')}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#101011">
  <link rel="icon" href="/images/favicon.ico" sizes="any">
  <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
  <link rel="preload" href="/fonts/lato-bold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  <script defer src="/site.js"></script>
  ${index ? `<script type="application/ld+json">${structuredData(origin, path, service)}</script>` : ''}
</head>
<body>
  ${header()}
  <main id="main">${body}</main>
  ${footer()}
</body>
</html>`;
}
