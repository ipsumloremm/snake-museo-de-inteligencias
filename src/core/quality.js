/* Calidad grafica: decide cuanto puede gastar el dispositivo. */
(function (window, document) {
  'use strict';

  var KEY = 'museoSerpiente.graficos';
  var MODES = ['auto', 'eco', 'alta'];
  var LABELS = { auto: 'Auto', eco: 'Ahorro', alta: 'Alta' };

  function media(query) {
    return !!(window.matchMedia && window.matchMedia(query).matches);
  }

  /* Telefonos, equipos modestos, ahorro de datos o movimiento reducido. */
  function isModest() {
    var nav = window.navigator;
    return media('(pointer: coarse)') ||
      media('(prefers-reduced-motion: reduce)') ||
      (nav.hardwareConcurrency || 8) <= 4 ||
      (nav.deviceMemory || 8) <= 4 ||
      !!(nav.connection && nav.connection.saveData);
  }

  var Quality = {
    mode: 'auto',
    eco: false,
    fps: 60,
    maxDpr: 1.5,

    apply: function () {
      this.eco = this.mode === 'eco' || (this.mode === 'auto' && isModest());
      this.fps = this.eco ? 30 : 60;
      this.maxDpr = this.eco ? 1 : 1.5;
      if (document.body) document.body.classList.toggle('eco', this.eco);
      var self = this;
      Array.prototype.forEach.call(document.querySelectorAll('[data-quality-label]'), function (el) {
        el.textContent = 'Gráficos: ' + LABELS[self.mode];
      });
    },

    cycle: function () {
      this.mode = MODES[(MODES.indexOf(this.mode) + 1) % MODES.length];
      try { window.localStorage.setItem(KEY, this.mode); } catch (err) { /* sin almacenamiento */ }
      this.apply();
    }
  };

  try {
    var saved = window.localStorage.getItem(KEY);
    if (MODES.indexOf(saved) !== -1) Quality.mode = saved;
  } catch (err) { /* sin almacenamiento */ }
  Quality.apply();

  window.MuseoQuality = Quality;
})(window, document);
