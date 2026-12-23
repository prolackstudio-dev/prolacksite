import { business as b, serviceOptions, services } from './content.js';
import { icon } from './icons.js';
import { escape } from './layout.js';

export function consultation() {
  return `<section class="section" id="anfrage"><div class="wrap split">
    <div>
      <span class="kicker">Kostenlose Online-Beratung</span>
      <h2>Zeigen Sie uns<br>Ihren Schaden.</h2>
      <p>Schicken Sie uns Fotos und eine kurze Beschreibung. Während unserer Geschäftszeiten melden wir uns möglichst innerhalb von 15 Minuten mit einer unverbindlichen Ersteinschätzung.</p>
      <p>Sie möchten direkt mit uns sprechen?</p>
      <div class="actions">
        <a class="btn outline" href="${b.whatsapp}">WhatsApp öffnen ${icon('upRight')}</a>
        <a class="text-link" href="tel:${b.tel}">${icon('phone')} Anrufen</a>
      </div>
    </div>
    <form action="/api/anfragen" method="post" enctype="multipart/form-data" id="request">
      <ol class="progress" hidden><li>01 Kontakt</li><li>02 Schaden</li><li>03 Prüfen</li></ol>
      <fieldset>
        <legend>Kontakt &amp; Fahrzeug</legend>
        <div class="fields">
          <label>Name<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
          <label>Telefonnummer<input type="tel" name="phone" autocomplete="tel" required maxlength="32" minlength="6" inputmode="tel"></label>
          <label>E-Mail (optional)<input type="email" name="email" autocomplete="email" maxlength="160"></label>
          <label>Marke &amp; Modell<input name="car" required maxlength="100" placeholder="z. B. VW Golf" pattern=".*\\S.*"></label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Schaden &amp; Fotos</legend>
        <label>Gewünschte Leistung<select name="service" required>
          <option value="">Bitte auswählen</option>
          ${serviceOptions.map((name, i) => `<option data-slug="${services[i]?.slug || 'sonstiges'}">${escape(name)}</option>`).join('')}
        </select></label>
        <label>Beschreibung<textarea name="message" rows="4" required maxlength="2500" placeholder="Wo ist der Schaden und wie groß ist er?"></textarea></label>
        <label>Fotos (optional)<input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp" aria-describedby="photo-note"></label>
        <p id="photo-note" class="note">Bis zu 4 Bilder (JPEG, PNG oder WebP), je max. 5 MB. Bitte vermeiden Sie erkennbare Personen und Kennzeichen.</p>
      </fieldset>
      <fieldset>
        <legend>Angaben prüfen</legend>
        <dl id="review"></dl>
        <p class="note">Wir verarbeiten Ihre Angaben zur Bearbeitung Ihrer Anfrage. Weitere Informationen finden Sie in den <a href="/datenschutz" target="_blank" rel="noopener">Datenschutzhinweisen</a>.</p>
      </fieldset>
      <div class="actions">
        <button type="button" class="text-link" id="back" hidden>Zurück</button>
        <button class="btn primary" type="submit"><span>Anfrage senden</span> ${icon('arrow')}</button>
      </div>
      <p id="status" role="status" tabindex="-1"></p>
    </form>
  </div></section>`;
}
