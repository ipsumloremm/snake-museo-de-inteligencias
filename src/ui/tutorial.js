/* Guia en pantalla del tutorial */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;
  var ARROWS = { up: '↑', right: '→', down: '↓', left: '←' };

  var TutorialUI = {
    els: {},

    init: function () {
      var $ = function (id) { return document.getElementById(id); };
      this.els = {
        coach: $('coach'), title: $('coachTitle'), hint: $('coachHint'),
        arrow: $('coachArrow'), steps: $('coachSteps'), count: $('coachCount')
      };
    },

    show: function (step, index, total) {
      document.body.classList.add('tutorial-mode');
      this.els.coach.hidden = false;
      this.els.title.textContent = step.title;
      this.els.hint.textContent = step.hint;
      this.els.count.textContent = (index + 1) + ' / ' + total;
      var dots = '';
      for (var i = 0; i < total; i++) {
        dots += '<i class="' + (i < index ? 'is-done' : i === index ? 'is-now' : '') + '"></i>';
      }
      this.els.steps.innerHTML = dots;
    },

    praise: function () {
      UI.wordBurst('¡BIEN!', 'is-teal');
    },

    setDirection: function (name) {
      this.els.arrow.textContent = ARROWS[name] || '•';
      Array.prototype.forEach.call(document.querySelectorAll('[data-dir]'), function (button) {
        button.classList.toggle('is-hint', button.getAttribute('data-dir') === name);
      });
    },

    hide: function () {
      document.body.classList.remove('tutorial-mode');
      this.els.coach.hidden = true;
      this.setDirection(null);
    }
  };

  Object.assign(UI, {
    showTutorialDone: function (info) {
      this.els.screenComplete.innerHTML =
        '<div class="modal-kicker">Tutorial completado</div>' +
        '<h2 class="modal-title">¡Ya sabes jugar!</h2>' +
        '<ul class="tutorial-recap">' +
          '<li><b>↑↓←→</b> o desliza</li>' +
          '<li><b>1·2·3</b> respeta el orden</li>' +
          '<li><b>✕</b> evita muros y tu cola</li>' +
          '<li><b>⇥</b> sal por la puerta</li>' +
        '</ul>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--primary" type="button" data-action="' + (info.hasProgress ? 'menu-continue' : 'tutorial-play') + '">' +
            (info.hasProgress ? 'Continuar mi partida' : 'Jugar la Sala 1') + '</button>' +
          '<button class="btn btn--ghost" type="button" data-action="tutorial">Repetir</button>' +
          '<button class="link-btn" type="button" data-action="gameover-menu">Menú</button>' +
        '</div>';
      this.showScreen('complete');
    }
  });

  window.MuseoTutorialUI = TutorialUI;
})(window, document);
