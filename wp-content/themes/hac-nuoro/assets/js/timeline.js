/**
 * HAC Nuoro – comparsa graduale delle tappe della timeline durante lo scorrimento.
 * Rispetta l'impostazione «riduci movimento» del sistema operativo.
 */
(function () {
	'use strict';
	var tappe = document.querySelectorAll('.hac-tappa');
	if (!tappe.length) { return; }
	var ridotto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (ridotto || !('IntersectionObserver' in window)) {
		tappe.forEach(function (t) { t.classList.add('is-visibile'); });
		return;
	}
	document.documentElement.classList.add('hac-timeline-animata');
	var osservatore = new IntersectionObserver(function (voci) {
		voci.forEach(function (v) {
			if (v.isIntersecting) {
				v.target.classList.add('is-visibile');
				osservatore.unobserve(v.target);
			}
		});
	}, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
	tappe.forEach(function (t) { osservatore.observe(t); });
})();
