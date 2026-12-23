export const business = {
  name: 'Prolack Studio',
  legal: 'Prolack Studio GbR',
  owners: 'Ivan Udovytskyi & Stanislav Vdoviuk',
  phone: '+49 1525 2099827',
  tel: '+4915252099827',
  email: 'prolackstudio@gmail.com',
  street: 'Schultenhofstraße 16',
  postcode: '45475',
  city: 'Mülheim an der Ruhr',
  maps: 'https://maps.app.goo.gl/1YBLa1fSqFxpKvcN8',
  whatsapp: 'https://wa.me/4915252099827',
};

export const services = [
  {
    id: 'lack', slug: 'autolackierung', name: 'Autolackierung',
    alt: 'Lackierpistole beim Auftragen von orangefarbenem Fahrzeuglack',
    intro: 'Vom einzelnen Bauteil bis zum gesamten Fahrzeug. Wir stimmen den Farbton auf Ihr Fahrzeug ab und sorgen für ein gleichmäßiges Finish.',
    items: ['Einzelteil- und Komplettlackierungen', 'Professionelle Farbanpassung', 'Beseitigung von Lackschäden'],
    question: 'Wie finden Sie den passenden Farbton?',
    answer: 'Der Farbcode Ihres Fahrzeugs ist ein erster Anhaltspunkt. Wir vergleichen den Ton mit dem vorhandenen Lack und berücksichtigen, wie sich die Farbe mit der Zeit verändert hat. Besonders bei Metalliclacken kommt es auch darauf an, wie das Licht auf die Fläche fällt.',
    tip: 'Fotografieren Sie das ganze Bauteil und die angrenzenden Flächen bei Tageslicht. Wenn Sie den Farbcode kennen, geben Sie ihn gerne mit an.',
  },
  {
    id: 'smart', slug: 'smart-repair', name: 'Smart Repair',
    alt: 'Punktuelle Ausbesserung eines kleinen Lackschadens mit einem Lackstift',
    intro: 'Kleine Schäden benötigen nicht immer eine umfangreiche Reparatur. Wo es technisch sinnvoll ist, bearbeiten wir gezielt den beschädigten Bereich.',
    items: ['Kratzer und Parkschäden', 'Lokale Lackreparaturen', 'Erhalt möglichst vieler Originallackflächen'],
    question: 'Wann reicht eine lokale Reparatur?',
    answer: 'Ein kleiner Parkschaden an einer Stoßfängerecke lässt sich oft lokal bearbeiten. Bei langen Kratzern über mehrere Bauteile prüfen wir, ob sich die Reparatur unauffällig in den übrigen Lack einfügen lässt. Entscheidend sind Lage, Größe und Tiefe des Schadens.',
    tip: 'Legen Sie beim Fotografieren ein Lineal neben den Kratzer. Eine zweite Aufnahme mit etwas Abstand zeigt uns, an welcher Stelle der Schaden sitzt.',
  },
  {
    id: 'karosserie', slug: 'karosseriearbeiten', name: 'Karosseriearbeiten',
    alt: 'Ausbeulen eines Karosserieblechs mit einem Karosseriehammer',
    intro: 'Wir bringen beschädigte Karosserieteile wieder in Form und prüfen, ob eine Instandsetzung statt eines Austauschs möglich ist.',
    items: ['Dellen und Verformungen', 'Instandsetzung von Karosserieteilen', 'Reparatur oder Austausch nach Schadensbewertung'],
    question: 'Lässt sich die Delle ausbeulen?',
    answer: 'Wir schauen uns die Form der Delle, die betroffenen Kanten und den Zustand der Lackoberfläche an. Bei einer verformten Tür prüfen wir auch, ob sich die Spaltmaße zu den benachbarten Teilen verändert haben. Den Reparaturweg stimmen wir mit Ihnen ab.',
    tip: 'Zeigen Sie uns die Verformung von vorne und schräg von der Seite. Hilfreich ist auch ein Foto der Übergänge zu den angrenzenden Bauteilen.',
  },
  {
    id: 'politur', slug: 'lackpolitur', name: 'Politur & Lackpflege',
    alt: 'Poliermaschine mit orangefarbenem Pad auf dunklem Fahrzeuglack',
    intro: 'Wir beurteilen den Zustand des Lacks und wählen die geeignete Aufbereitung für einen gepflegten, gleichmäßigen Glanz.',
    items: ['Entfernung oberflächlicher Kratzer', 'Aufbereitung matter Lackflächen', 'Professionelle Hochglanzpolitur'],
    question: 'Welche Spuren entfernt eine Politur?',
    answer: 'Feine Waschspuren und oberflächliche Kratzer im Klarlack können wir häufig durch Polieren reduzieren. Reicht eine Beschädigung bis in die Farbschicht, besprechen wir mit Ihnen eine lokale Reparatur oder eine Lackierung.',
    tip: 'Fotografieren Sie die saubere, trockene Oberfläche aus zwei Winkeln. Im seitlich einfallenden Licht werden matte Stellen und feine Kratzer besser sichtbar.',
  },
  {
    id: 'chrome', slug: 'chrome-delete', name: 'Chrome Delete',
    alt: 'Schwarze Fensterzierleiste an einem orangefarbenen Fahrzeug',
    intro: 'Ein neuer Look für Ihr Fahrzeug. Wir gestalten Chrom- und Zierelemente nach Ihren individuellen Wünschen.',
    items: ['Individuelle optische Gestaltung', 'Abstimmung von Farbe und Finish', 'Bearbeitung geeigneter Zierelemente'],
    question: 'Welche Leisten können wir verändern?',
    answer: 'Anhand der Oberfläche, des Materials und der Befestigung klären wir, welche Teile sich für eine Bearbeitung eignen. Gemeinsam stimmen wir ab, ob zum Beispiel glänzendes Schwarz oder ein dezenteres Finish zu den übrigen Fahrzeugdetails passt.',
    tip: 'Schicken Sie eine Gesamtansicht Ihres Fahrzeugs und eine Nahaufnahme der Zierleisten. Nennen Sie uns die gewünschte Farbe und den Glanzgrad.',
  },
  {
    id: 'rost', slug: 'korrosionsschutz', name: 'Korrosionsschutz',
    alt: 'Auftragen einer Schutzschicht am Unterboden eines Fahrzeugs',
    intro: 'Feuchtigkeit und Streusalz können dem Fahrzeug langfristig zusetzen. Wir beurteilen den Unterboden und stimmen die Behandlung auf seinen Zustand ab.',
    items: ['Entfernung geeigneter Roststellen', 'Unterboden- und Korrosionsschutz', 'Professionelle Waxoyl-Materialien'],
    question: 'Was passiert vor dem Unterbodenschutz?',
    answer: 'Zuerst sehen wir uns den Unterboden und die vorhandene Schutzschicht an. Wir beurteilen, welche Stellen vorbereitet werden müssen und wo eine weitergehende Instandsetzung nötig ist. Danach legen wir mit Ihnen den Umfang der Behandlung fest.',
    tip: 'Nennen Sie uns das Baujahr und bekannte Vorbehandlungen. Für eine erste Anfrage genügen vorhandene Bilder. Den Unterboden prüfen wir in der Werkstatt.',
  },
];
export const servicePath = service => '/leistungen/' + service.slug;
export const serviceOptions = [...services.map(service => service.name), 'Sonstiges'];

export const steps = [
  ['Schaden zeigen', 'Senden Sie uns Fotos oder besuchen Sie uns mit Ihrem Fahrzeug.'],
  ['Beratung erhalten', 'Wir prüfen die Möglichkeiten und geben eine erste Einschätzung.'],
  ['Termin vereinbaren', 'Wir besprechen Aufwand, Preis und voraussichtliche Dauer.'],
  ['Reparatur', 'Unser Team führt die vereinbarten Arbeiten aus.'],
  ['Qualitätskontrolle', 'Wir kontrollieren das Ergebnis vor der Fahrzeugübergabe.'],
];
export const examples = [
  ['smart', 'Smart Repair', 'Cupra', 'Heckklappe', 'Lokale Instandsetzung eines Lack- und Karosserieschadens.'],
  ['karosserie', 'Karosserie & Lack', 'Volkswagen', 'Türen', 'Richtarbeiten, Oberflächenvorbereitung und Lackierung der Türen.'],
  ['rost', 'Korrosionsschutz', 'Lexus', 'Unterboden', 'Behandlung des Unterbodens und Dokumentation der Arbeitsschritte.'],
];
export const questions = [
  ['Was kostet die Reparatur?', 'Das hängt vom Schaden und der gewählten Reparaturmethode ab. Senden Sie uns Fotos für eine kostenlose Ersteinschätzung.'],
  ['Wie lange dauert die Reparatur?', 'Kleinere Schäden lassen sich häufig innerhalb weniger Stunden beheben. Umfangreichere Arbeiten benötigen mehrere Tage. Die voraussichtliche Dauer besprechen wir vor Auftragserteilung.'],
  ['Muss das beschädigte Bauteil ausgetauscht werden?', 'Nicht immer. Wir prüfen, ob eine fachgerechte Instandsetzung technisch und wirtschaftlich sinnvoll ist.'],
  ['Wie funktioniert die Online-Beratung?', 'Senden Sie uns Fotos, Fahrzeugmodell und eine kurze Beschreibung. Wir melden uns mit einer ersten Einschätzung.'],
  ['Kann ich mein Leasingfahrzeug vor der Rückgabe reparieren lassen?', 'Ja, wir beurteilen Kratzer, Dellen und Lackschäden und besprechen geeignete Reparaturmöglichkeiten.'],
  ['Arbeiten Sie mit Gewerbekunden?', 'Ja. Wir bearbeiten Anfragen für einzelne Nutzfahrzeuge und Fuhrparks.'],
  ['Bieten Sie einen Hol- und Bringservice an?', 'Nach vorheriger Absprache ist ein Hol- und Bringservice möglich. Die Konditionen besprechen wir individuell.'],
  ['Kann ich einen Versicherungsschaden reparieren lassen?', 'Kontaktieren Sie uns mit den vorhandenen Informationen zum Schaden. Wir besprechen die Reparatur und klären die weiteren Schritte individuell.'],
];
