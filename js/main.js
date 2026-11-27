/* Studio Medin — JavaScript del sito (vanilla, nessuna dipendenza). */
(function () {
  'use strict';

  /* Menu mobile ---------------------------------------------------------- */
  var bottone = document.querySelector('.menu-btn');
  var pannello = bottone && document.getElementById(bottone.getAttribute('aria-controls'));

  if (bottone && pannello) {
    var etichetta = bottone.querySelector('.menu-etichetta');

    var imposta = function (aperto, restituisciFocus) {
      bottone.setAttribute('aria-expanded', String(aperto));
      pannello.classList.toggle('aperto', aperto);
      if (etichetta) etichetta.textContent = aperto ? 'Chiudi' : 'Menu';
      if (!aperto && restituisciFocus) bottone.focus();
    };

    bottone.addEventListener('click', function () {
      imposta(bottone.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bottone.getAttribute('aria-expanded') === 'true') {
        imposta(false, true);
      }
    });

    // Tornando a una larghezza desktop il pannello si richiude
    var desktop = window.matchMedia('(min-width: 900px)');
    var alCambio = function (mq) { if (mq.matches) imposta(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', alCambio);
    else if (desktop.addListener) desktop.addListener(alCambio);
  }

  /* Consenso ai cookie ----------------------------------------------------
     Il sito non usa cookie propri. L'unico contenuto di terze parti è la mappa
     di Google nella pagina Contatti, che può installare cookie di Google:
     viene caricata solo dopo il consenso alla categoria "esterni".
     La scelta resta salvata nel browser (localStorage, nessun cookie) per
     6 mesi, poi il banner viene riproposto. Dal footer, "Preferenze cookie"
     riapre il banner in qualunque momento.
     Per aggiungere un contenuto soggetto a consenso: un <iframe> con
     data-consenso="esterni" e l'indirizzo in data-src (non in src). */
  var CHIAVE = 'studiomedin-consenso';
  var VERSIONE = 1;
  var DURATA_MS = 1000 * 60 * 60 * 24 * 182; // circa 6 mesi
  var radice = (document.querySelector('script[src$="js/main.js"]') || { getAttribute: function () { return 'js/main.js'; } })
    .getAttribute('src').replace(/js\/main\.js$/, '');

  var leggiScelta = function () {
    try {
      var dato = JSON.parse(window.localStorage.getItem(CHIAVE));
      if (!dato || dato.v !== VERSIONE || Date.now() - dato.data > DURATA_MS) return null;
      return dato;
    } catch (e) {
      return null;
    }
  };

  var salvaScelta = function (esterni) {
    var dato = { v: VERSIONE, data: Date.now(), esterni: !!esterni };
    try { window.localStorage.setItem(CHIAVE, JSON.stringify(dato)); } catch (e) { /* archivio non disponibile */ }
    return dato;
  };

  // Attiva o disattiva i contenuti soggetti a consenso
  var applica = function (scelta) {
    var consentito = !!(scelta && scelta.esterni);
    Array.prototype.forEach.call(document.querySelectorAll('[data-consenso="esterni"]'), function (el) {
      var contenitore = el.closest('.mappa');
      if (consentito) {
        if (!el.getAttribute('src')) el.setAttribute('src', el.getAttribute('data-src'));
        el.hidden = false;
        if (contenitore) contenitore.classList.add('caricata');
      } else {
        if (el.getAttribute('src')) el.removeAttribute('src');
        el.hidden = true;
        if (contenitore) contenitore.classList.remove('caricata');
      }
    });
  };

  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  var banner = document.createElement('section');
  banner.className = 'banner-cookie';
  banner.id = 'banner-cookie';
  banner.setAttribute('aria-labelledby', 'banner-cookie-titolo');
  banner.hidden = true;
  banner.innerHTML =
    '<div class="banner-cookie__testa">' +
      '<h2 class="banner-cookie__titolo" id="banner-cookie-titolo" tabindex="-1">Rispettiamo la tua privacy</h2>' +
      '<button class="banner-cookie__chiudi" type="button" data-azione="rifiuta" aria-label="Chiudi e rifiuta i cookie non necessari">' + X + '</button>' +
    '</div>' +
    '<p>Questo sito non usa cookie di profilazione né statistiche. Con il tuo consenso carichiamo la mappa di Google nella pagina Contatti, che può installare cookie di Google. Puoi cambiare idea in ogni momento da «Preferenze cookie», in fondo a ogni pagina. Dettagli nella <a href="' + radice + 'cookie-policy.html">cookie policy</a>.</p>' +
    '<div class="preferenze" id="preferenze-cookie" hidden>' +
      '<div class="preferenza">' +
        '<span class="preferenza__testo"><strong id="pref-necessari">Necessari</strong><span>Salvano la tua scelta sui cookie. Sempre attivi.</span></span>' +
        '<span class="interruttore"><input type="checkbox" checked disabled aria-labelledby="pref-necessari"></span>' +
      '</div>' +
      '<div class="preferenza">' +
        '<span class="preferenza__testo"><strong id="pref-esterni">Contenuti di terze parti</strong><span>Mappa di Google Maps nella pagina Contatti.</span></span>' +
        '<label class="interruttore"><input type="checkbox" id="consenso-esterni" aria-labelledby="pref-esterni"></label>' +
      '</div>' +
    '</div>' +
    '<div class="banner-cookie__azioni">' +
      '<button class="btn btn--secondario" type="button" data-azione="rifiuta">Rifiuta</button>' +
      '<button class="btn btn--secondario" type="button" data-azione="personalizza" aria-expanded="false" aria-controls="preferenze-cookie">Personalizza</button>' +
      '<button class="btn btn--scuro" type="button" data-azione="accetta">Accetta</button>' +
    '</div>';
  // Dopo il link "Vai al contenuto", così resta il primo elemento raggiungibile con Tab
  var salta = document.querySelector('.salta');
  document.body.insertBefore(banner, salta ? salta.nextSibling : document.body.firstChild);

  var pannelloPref = banner.querySelector('#preferenze-cookie');
  var bottonePers = banner.querySelector('[data-azione="personalizza"]');
  var casellaEsterni = banner.querySelector('#consenso-esterni');
  var focusPrecedente = null;

  var apriBanner = function (conPreferenze) {
    var scelta = leggiScelta();
    casellaEsterni.checked = !!(scelta && scelta.esterni);
    pannelloPref.hidden = !conPreferenze;
    bottonePers.setAttribute('aria-expanded', String(!!conPreferenze));
    bottonePers.textContent = conPreferenze ? 'Salva le preferenze' : 'Personalizza';
    banner.hidden = false;
  };

  var chiudiBanner = function () {
    banner.hidden = true;
    if (focusPrecedente && document.contains(focusPrecedente)) focusPrecedente.focus();
    focusPrecedente = null;
  };

  var decidi = function (esterni) {
    applica(salvaScelta(esterni));
    chiudiBanner();
  };

  banner.addEventListener('click', function (e) {
    var azione = e.target.closest('[data-azione]');
    if (!azione) return;
    var tipo = azione.getAttribute('data-azione');
    if (tipo === 'accetta') decidi(true);
    else if (tipo === 'rifiuta') decidi(false);
    else if (tipo === 'personalizza') {
      if (pannelloPref.hidden) apriBanner(true);
      else decidi(casellaEsterni.checked);
    }
  });

  // "Preferenze cookie" nel footer
  Array.prototype.forEach.call(document.querySelectorAll('[data-apri-preferenze]'), function (btn) {
    var voce = btn.closest('.voce-preferenze');
    if (voce) voce.hidden = false;
    btn.addEventListener('click', function () {
      focusPrecedente = btn;
      apriBanner(true);
      banner.querySelector('#banner-cookie-titolo').focus();
    });
  });

  // "Mostra la mappa": è un consenso esplicito ai contenuti di terze parti
  Array.prototype.forEach.call(document.querySelectorAll('[data-carica-mappa]'), function (btn) {
    btn.addEventListener('click', function () {
      var scelta = leggiScelta();
      if (!scelta || !scelta.esterni) decidi(true);
    });
  });

  var sceltaIniziale = leggiScelta();
  applica(sceltaIniziale);
  if (!sceltaIniziale) apriBanner(false);
})();
