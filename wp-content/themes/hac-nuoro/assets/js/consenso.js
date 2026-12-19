/**
 * HAC Nuoro – consenso ai cookie e riquadro Facebook.
 * La scelta resta valida sei mesi (cookie tecnico "hac_consenso").
 */
(function () {
	'use strict';

	var NOME = 'hac_consenso';
	var DURATA = 60 * 60 * 24 * 182; // circa sei mesi, in secondi

	function leggi() {
		var m = document.cookie.match(/(?:^|;\s*)hac_consenso=(si|no)/);
		return m ? m[1] : null;
	}

	function salva(valore) {
		var sicuro = location.protocol === 'https:' ? '; Secure' : '';
		document.cookie = NOME + '=' + valore + '; Max-Age=' + DURATA + '; Path=/; SameSite=Lax' + sicuro;
	}

	var banner = document.getElementById('hac-cookie');
	var ultimoFocus = null;

	function mostraBanner() {
		if (!banner) { return; }
		ultimoFocus = document.activeElement;
		banner.hidden = false;
		var primo = banner.querySelector('.hac-cookie__pulsante');
		if (primo) { primo.focus(); }
	}

	function nascondiBanner() {
		if (!banner) { return; }
		banner.hidden = true;
		if (ultimoFocus && ultimoFocus.focus) { ultimoFocus.focus(); }
	}

	function caricaFacebook(box) {
		if (box.querySelector('iframe')) { return; }
		var larghezza = Math.max(180, Math.min(500, Math.floor(box.clientWidth)));
		var altezza = parseInt(box.getAttribute('data-altezza'), 10) || 600;
		var src = 'https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(box.getAttribute('data-href')) +
			'&tabs=timeline&width=' + larghezza + '&height=' + altezza +
			'&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false&locale=it_IT';
		var iframe = document.createElement('iframe');
		iframe.src = src;
		iframe.width = larghezza;
		iframe.height = altezza;
		iframe.title = 'Post della pagina Facebook dell\'HAC Nuoro';
		iframe.loading = 'lazy';
		iframe.setAttribute('scrolling', 'no');
		iframe.setAttribute('allow', 'encrypted-media; clipboard-write; picture-in-picture; web-share');
		iframe.style.border = 'none';
		iframe.style.overflow = 'hidden';
		box.classList.add('is-caricato');
		box.appendChild(iframe);
	}

	function scaricaFacebook(box) {
		var iframe = box.querySelector('iframe');
		if (iframe) { iframe.remove(); }
		box.classList.remove('is-caricato');
	}

	function caricaInstagram(box) {
		var dest = box.querySelector('.hac-instagram__feed');
		var tpl = box.querySelector('template.hac-instagram__contenuto');
		if (!dest || !tpl || dest.childNodes.length) { return; }
		dest.appendChild(tpl.content.cloneNode(true));
		box.classList.add('is-caricato');
		// Avvia gli script del plugin Instagram Feed sul contenuto appena inserito.
		if (typeof window.sbi_init === 'function') {
			try { window.sbi_init(); } catch (err) { /* nessuna azione */ }
		}
	}

	function scaricaInstagram(box) {
		var dest = box.querySelector('.hac-instagram__feed');
		if (dest) { dest.innerHTML = ''; }
		box.classList.remove('is-caricato');
	}

	function applica() {
		var scelta = leggi();
		document.querySelectorAll('.hac-facebook').forEach(function (box) {
			if (scelta === 'si') { caricaFacebook(box); } else { scaricaFacebook(box); }
		});
		document.querySelectorAll('.hac-instagram').forEach(function (box) {
			if (scelta === 'si') { caricaInstagram(box); } else { scaricaInstagram(box); }
		});
	}

	function scegli(valore) {
		salva(valore);
		nascondiBanner();
		applica();
	}

	document.addEventListener('click', function (e) {
		var t = e.target.closest('[data-hac-consenso], .hac-facebook__mostra, .hac-preferenze-cookie, a[href="#preferenze-cookie"]');
		if (!t) { return; }
		if (t.hasAttribute('data-hac-consenso')) {
			scegli(t.getAttribute('data-hac-consenso'));
		} else if (t.classList.contains('hac-facebook__mostra')) {
			scegli('si');
		} else {
			e.preventDefault();
			mostraBanner();
		}
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && banner && !banner.hidden) {
			scegli('no');
		}
	});

	// Instagram comunica l'altezza del post incorporato: adatta l'iframe.
	window.addEventListener('message', function (e) {
		if (e.origin !== 'https://www.instagram.com') { return; }
		var dati = e.data;
		if (typeof dati === 'string') {
			try { dati = JSON.parse(dati); } catch (err) { return; }
		}
		if (!dati || dati.type !== 'MEASURE' || !dati.details || !dati.details.height) { return; }
		document.querySelectorAll('iframe.hac-ig-frame').forEach(function (f) {
			if (f.contentWindow === e.source) { f.height = Math.ceil(dati.details.height); }
		});
	});

	if (leggi() === null) {
		mostraBanner();
	}
	applica();
})();
