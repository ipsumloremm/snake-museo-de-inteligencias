/* ============================================================
   Museo de la Inteligencia Espacial — almacenamiento local
   Guarda el progreso del museo en localStorage. Si el navegador
   bloquea el almacenamiento (por ejemplo, en modo privado), el
   juego sigue funcionando solo durante la sesión actual.
   ============================================================ */

(function (window) {
  'use strict';

  var KEY = 'museoSerpiente.v1';

  var DEFAULTS = {
    sound: true,
    unlocked: 0,       // índice de la sala más avanzada desbloqueada (0-5)
    currentRoom: 0,    // última sala jugada
    score: 0,
    stamps: [],        // índices de salas completadas
    best: 0,
    completed: false,
    tutorialDone: false
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitize(raw) {
    var data = clone(DEFAULTS);
    if (!raw || typeof raw !== 'object') return data;

    if (typeof raw.sound === 'boolean') data.sound = raw.sound;
    if (Number.isFinite(raw.unlocked)) {
      data.unlocked = Math.max(0, Math.min(5, Math.floor(raw.unlocked)));
    }
    if (Number.isFinite(raw.currentRoom)) {
      data.currentRoom = Math.max(0, Math.min(5, Math.floor(raw.currentRoom)));
    }
    if (Number.isFinite(raw.score)) data.score = Math.max(0, Math.floor(raw.score));
    if (Number.isFinite(raw.best)) data.best = Math.max(0, Math.floor(raw.best));
    if (typeof raw.completed === 'boolean') data.completed = raw.completed;
    if (typeof raw.tutorialDone === 'boolean') data.tutorialDone = raw.tutorialDone;

    if (Array.isArray(raw.stamps)) {
      data.stamps = raw.stamps
        .filter(function (n) { return Number.isFinite(n) && n >= 0 && n <= 5; })
        .map(function (n) { return Math.floor(n); })
        .filter(function (n, i, arr) { return arr.indexOf(n) === i; })
        .sort(function (a, b) { return a - b; });
    }

    return data;
  }

  var MuseoStorage = {
    KEY: KEY,

    load: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (!raw) return clone(DEFAULTS);
        return sanitize(JSON.parse(raw));
      } catch (err) {
        return clone(DEFAULTS);
      }
    },

    save: function (data) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(sanitize(data)));
        return true;
      } catch (err) {
        return false;
      }
    },

    defaults: function () {
      return clone(DEFAULTS);
    },

    hasProgress: function (data) {
      if (!data) return false;
      return data.unlocked > 0 || data.score > 0 || (data.stamps && data.stamps.length > 0) || data.completed;
    },

    clear: function () {
      try {
        window.localStorage.removeItem(KEY);
      } catch (err) { /* sin almacenamiento disponible */ }
    }
  };

  window.MuseoStorage = MuseoStorage;
})(window);
