/* Fichas, preguntas, pausa y finales */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;
  var ROOM_TIPS = window.MuseoUIData.ROOM_TIPS;

  function shortTitle(def) { return def.navTitle; }

  Object.assign(UI, {
    /* ---------------- Ficha de sala ---------------- */

    showBriefing: function (def, index, onStart) {
      this._briefStart = onStart;
      var self = this;
      var facts = (def.facts || []).map(function (f) {
        return '<li>' + f + '</li>';
      }).join('');

      var sequence = '';
      if (index === 0) {
        var seq = ['pequeña roja', 'mediana verde', 'grande roja', 'pequeña verde', 'mediana dorada', 'grande verde', 'pequeña dorada', 'mediana roja', 'grande dorada'];
        sequence = '<div class="briefing-seq" aria-label="Orden de las manzanas">' +
          seq.map(function (s, i) { return '<span class="seq-chip"><b>' + (i + 1) + '</b>' + s + '</span>'; }).join('') +
          '</div>';
      }
      if (index === 3) {
        sequence = '<div class="briefing-seq" aria-label="Orden de las llaves">' +
          ['Sala de estar', 'Cocina', 'Dormitorio', 'Jardín'].map(function (s, i) {
            return '<span class="seq-chip"><b>' + (i + 1) + '</b>' + s + '</span>';
          }).join('') + '</div>';
      }
      if (index === 4) {
        sequence = '<div class="briefing-seq" aria-label="Fases de la sala">' +
          ['Mapa', 'Compuertas', 'Profesiones'].map(function (s, i) {
            return '<span class="seq-chip"><b>' + (i + 1) + '</b>' + s + '</span>';
          }).join('') + '</div>';
      }

      var startLabel = index === 5 ? 'Entrar en la sala final' : index === 4 ? 'Comenzar las tres fases' : 'Comenzar la sala';

      this.els.screenBriefing.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="briefing-head">' +
          '<div>' +
            '<div class="modal-kicker">' + def.kicker + ' · FICHA EDUCATIVA</div>' +
            '<h2 class="briefing-title">' + def.title + '</h2>' +
          '</div>' +
          '<div class="briefing-index" aria-hidden="true">SALA<br>' + (index + 1) + '</div>' +
        '</div>' +
        '<div class="briefing-objective"><strong>Misión de la sala</strong><p>' + def.objective + '</p></div>' +
        sequence +
        '<details class="briefing-more"><summary>Leer la ficha del museo</summary>' +
        '<div class="briefing-plaque">' + def.plaque + '</div>' +
        (def.quote ? '<div class="briefing-quote">' + def.quote + '</div>' : '') +
        (facts ? '<h3 class="tag-label">' + (def.factsTitle || 'En esta sala') + '</h3><ul class="briefing-facts">' + facts + '</ul>' : '') +
        '<p class="briefing-tip">' + ROOM_TIPS[index] + '</p>' +
        '</details>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--primary" type="button" data-action="brief-start">' + startLabel + '</button>' +
          '<button class="link-btn" type="button" data-action="brief-exit">Volver al menú</button>' +
        '</div>';

      this.showScreen('briefing');
    },

    /* ---------------- Mitos ---------------- */

    showMythIntro: function (def, phase, onStart) {
      this._mythStart = onStart;
      var myth = def.myths[phase];
      var seals = '';
      for (var i = 0; i < 4; i++) {
        seals += '<span class="myth-seal' + (i < phase ? ' is-broken' : i === phase ? ' is-current' : '') + '" aria-label="Mito ' + (i + 1) + (i < phase ? ' derrotado' : ' pendiente') + '">' + (i < phase ? '×' : i + 1) + '</span>';
      }

      var options = '';
      if (phase === 0 || phase === 1 || phase === 3) {
        options = '<div class="myth-options"><h3>Burbujas que verás en la sala</h3><ol>' +
          myth.options.map(function (o) { return '<li>' + o + '</li>'; }).join('') +
          '</ol></div>';
      } else {
        options = '<div class="myth-options"><h3>Lo que debes recoger</h3><ul>' +
          '<li>4 iconos de profesiones variadas: piloto, cirujano/a, ingeniero/a, cartógrafo/a, deportista o diseñador/a.</li>' +
          '<li>Los iconos de artista y arquitecto también están en la sala: el mito dice que SOLO ellos tienen esta inteligencia.</li>' +
          '</ul></div>';
      }

      this.els.screenMyth.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="modal-kicker">El Guardián de los Mitos · Mito ' + myth.number + ' de 4</div>' +
        '<div class="myth-progress">' + seals + '</div>' +
        '<h2 class="modal-title">Mito ' + myth.number + '</h2>' +
        '<div class="myth-quote">' + myth.myth + '</div>' +
        '<p class="myth-hint">' + myth.hint + '</p>' +
        options +
        '<p class="briefing-tip">En la sala, toca la burbuja correcta. Las burbujas con respuestas falsas te quitan una vida. El Guardián pierde un sello con cada acierto.</p>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--primary" type="button" data-action="myth-start">Comenzar el reto</button>' +
          '<button class="link-btn" type="button" data-action="gameover-menu">Volver al menú</button>' +
        '</div>';

      this.showScreen('myth');
    },

    showJustification: function (myth, defeated, onNext) {
      this._justNext = onNext;
      var seals = '';
      for (var i = 0; i < 4; i++) {
        seals += '<span class="myth-seal' + (i < defeated ? ' is-broken' : '') + '" aria-label="Mito ' + (i + 1) + (i < defeated ? ' derrotado' : ' pendiente') + '">' + (i < defeated ? '×' : i + 1) + '</span>';
      }
      var nextLabel = defeated >= 4 ? 'Ver la Manzana Dorada' : 'Siguiente mito';

      this.els.screenJustification.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="modal-kicker">Respuesta correcta · Mito ' + myth.number + '</div>' +
        '<h2 class="modal-title">¡Mito roto!</h2>' +
        '<div class="myth-progress">' + seals + '</div>' +
        '<div class="answer-banner"><span>La respuesta correcta</span><strong>' + myth.answer + '</strong></div>' +
        '<p class="justification-text">' + myth.justification + '</p>' +
        '<p class="briefing-tip">El Guardián de los Mitos pierde un sello. Cada idea falsa menos es una mirada más amplia.</p>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--primary" type="button" data-action="just-next">' + nextLabel + '</button>' +
          '<button class="link-btn" type="button" data-action="gameover-menu">Volver al menú</button>' +
        '</div>';

      this.showScreen('justification');
    },

    /* ---------------- Pregunta del Avión ---------------- */

    showAvionQuiz: function (data, onResult) {
      this._quiz = { data: data, selected: null, onResult: onResult };
      var options = data.options.map(function (option, i) {
        return '<button class="quiz-option" type="button" data-action="quiz-answer" data-index="' + i + '">' +
          '<span class="quiz-letter">' + String.fromCharCode(65 + i) + '</span>' +
          '<span>' + option + '</span>' +
          '</button>';
      }).join('');

      this.els.quizCard.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="modal-kicker">Avión · Validación de inteligencia espacial</div>' +
        '<h2 class="modal-title">Antes de volar</h2>' +
        '<p class="quiz-question">' + data.question + '</p>' +
        '<div class="quiz-options">' + options + '</div>' +
        '<div id="quizFeedback"></div>' +
        '<div class="modal-actions" id="quizActions"></div>';

      this.showScreen('quiz');
    },

    answerQuiz: function (index) {
      if (!this._quiz || this._quiz.selected !== null) return;
      var data = this._quiz.data;
      this._quiz.selected = index;
      var correct = index === data.correct;
      var options = this.els.quizCard.querySelectorAll('.quiz-option');
      options.forEach(function (btn, i) {
        btn.disabled = true;
        if (i === data.correct) btn.classList.add('is-correct');
        if (i === index && !correct) btn.classList.add('is-wrong');
      });
      var feedback = document.getElementById('quizFeedback');
      if (feedback) {
        feedback.className = 'quiz-feedback' + (correct ? '' : ' is-wrong');
        feedback.innerHTML = '<strong>' + (correct ? 'Respuesta correcta' : 'Respuesta incorrecta') + '</strong>' + data.explanation;
      }
      var actions = document.getElementById('quizActions');
      if (actions) {
        actions.innerHTML = '<button class="btn btn--primary" type="button" data-action="quiz-continue">' +
          (correct ? 'Activar el Avión' : 'Continuar sin Avión') +
          '</button>';
      }
      if (window.MuseoAudio.click) window.MuseoAudio.click();
    },

    continueQuiz: function () {
      if (!this._quiz) return;
      var quiz = this._quiz;
      this._quiz = null;
      this.hideScreens();
      if (quiz.onResult) quiz.onResult(quiz.selected === quiz.data.correct);
    },

    /* ---------------- Completar / fin ---------------- */

    showComplete: function (data, onNext) {
      this._completeNext = onNext;
      var def = data.def;
      var isLast = data.nextIsBoss;
      var nextLabel = isLast ? 'Siguiente: El Guardián de los Mitos' : 'Siguiente: Sala ' + (data.index + 2);

      this.els.screenComplete.innerHTML =
        '<span class="complete-burst" aria-hidden="true"></span>' +
        '<div class="complete-card-inner">' +
          '<span class="tape tape--top" aria-hidden="true"></span>' +
          '<div class="modal-kicker">Sello ' + (data.index + 1) + ' de 6 · Boleto de museo</div>' +
          '<div class="stamp-slam" aria-label="Sello: ' + data.stamp + '">SALA ' + (data.index + 1) + '<br>COMPLETADA<small>' + data.stamp + '</small></div>' +
          '<h2 class="complete-title">¡Sala superada!</h2>' +
          '<p class="complete-message">' + def.completion + '</p>' +
          '<div class="complete-stats">' +
            '<span class="stat-chip">Puntos <b>' + data.score + '</b></span>' +
            '<span class="stat-chip">Bonus <b>+' + data.bonus + '</b></span>' +
            '<span class="stat-chip">Vidas <b>' + data.lives + '</b></span>' +
          '</div>' +
          '<p class="next-room-label">' + nextLabel + '</p>' +
          '<div class="modal-actions modal-actions--split">' +
            '<button class="btn btn--primary" type="button" data-action="complete-next">' + (isLast ? 'Ir a la sala final' : 'Siguiente sala') + '</button>' +
            '<button class="link-btn" type="button" data-action="gameover-menu">Volver al menú</button>' +
          '</div>' +
        '</div>';

      this.showScreen('complete');
      this.confetti();
      window.setTimeout(function () { window.MuseoAudio.stamp(); }, 300);
    },

    showGameOver: function (data) {
      var def = data.def;
      this.els.screenGameOver.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="modal-kicker">' + def.kicker + ' · Visita interrumpida</div>' +
        '<h2 class="gameover-title">La serpiente necesita<br>un respiro</h2>' +
        '<div class="gameover-reason"><strong>Último aviso del museo:</strong> ' + data.reason + '</div>' +
        '<p class="encouragement">No pasa nada. Observar, imaginar y volver a intentarlo también es practicar la inteligencia espacial. Tu progreso del museo sigue guardado.</p>' +
        '<div class="gameover-score">' +
          '<div><span>Puntos</span><b>' + data.score + '</b></div>' +
          '<div><span>Récord</span><b>' + data.best + '</b></div>' +
          '<div><span>Sala</span><b>' + (data.room + 1) + '/6</b></div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn--primary" type="button" data-action="gameover-retry">Reintentar la sala</button>' +
          '<button class="btn btn--ghost" type="button" data-action="gameover-menu">Volver al menú</button>' +
        '</div>' +
        '<p class="briefing-tip">Reintentar empieza esta sala con 3 vidas. No vuelves al principio del museo.</p>';

      this.showScreen('gameover');
    },

    showVictory: function (data) {
      var defs = this.game.defs;
      var stamps = defs.map(function (def, i) {
        var done = data.stamps.indexOf(i) !== -1;
        return '<div class="victory-stamp' + (done ? ' is-done' : '') + '">' +
          '<b>SALA ' + (i + 1) + '</b>' + shortTitle(def) +
          '</div>';
      }).join('');

      this.els.screenVictory.innerHTML =
        '<div class="victory-rays" aria-hidden="true"></div>' +
        '<div class="victory-inner">' +
          '<span class="tape tape--top" aria-hidden="true"></span>' +
          '<div class="victory-kicker">Museo de la Inteligencia Espacial · 6/6 salas</div>' +
          '<div class="victory-apple" aria-hidden="true">' +
            '<svg viewBox="0 0 100 100" width="82" height="82" role="presentation">' +
              '<circle cx="50" cy="54" r="34" fill="#e0b64b" stroke="#5a3f0d" stroke-width="3"/>' +
              '<path d="M50 42 C 36 26, 22 48, 34 62 C 42 72, 58 72, 66 62 C 78 48, 64 26, 50 42 Z" fill="#f4cf62" stroke="#5a3f0d" stroke-width="3"/>' +
              '<path d="M50 42 C 52 30, 56 26, 61 24" fill="none" stroke="#5a3f0d" stroke-width="4" stroke-linecap="round"/>' +
              '<ellipse cx="62" cy="27" rx="9" ry="5" fill="#7fa34d" stroke="#415a21" stroke-width="2" transform="rotate(-24 62 27)"/>' +
              '<circle cx="38" cy="52" r="4" fill="#fff6c4" opacity=".8"/>' +
            '</svg>' +
          '</div>' +
          '<h2 class="victory-title">¡Manzana Dorada recuperada!</h2>' +
          '<p class="victory-message"><strong>¡Has recuperado la Manzana Dorada de la Inteligencia Espacial!</strong> La inteligencia espacial no es solo dibujar bien. Es imaginar, orientarse, comprender formas, leer mapas y resolver problemas en el espacio. Todas las personas pueden desarrollarla.</p>' +
          '<p class="complete-message"><strong>¡Museo de la Inteligencia Espacial completado!</strong></p>' +
          '<div class="victory-stats">' +
            '<div class="victory-stat"><span>Puntos</span><b>' + data.score + '</b></div>' +
            '<div class="victory-stat"><span>Salas</span><b>6/6</b></div>' +
            '<div class="victory-stat"><span>Mitos</span><b>4/4</b></div>' +
          '</div>' +
          '<div class="victory-ticket"><h3>Boleto de museo · todos los sellos</h3><div class="victory-stamp-grid">' + stamps + '</div></div>' +
          '<div class="modal-actions">' +
            '<button class="btn btn--primary" type="button" data-action="victory-again">Jugar de nuevo</button>' +
            '<button class="btn btn--ghost" type="button" data-action="victory-menu">Volver al menú</button>' +
          '</div>' +
        '</div>';

      this.showScreen('victory');
    },

    showPause: function (game) {
      var def = game.defs[game.levelIndex];
      var hearts = '';
      for (var i = 0; i < 3; i++) hearts += '<span class="life' + (i < game.lives ? '' : ' is-lost') + '" aria-hidden="true"></span>';
      var stamps = this.stampChips(game.stamps, game.levelIndex);

      this.els.screenPause.innerHTML =
        '<span class="tape tape--top" aria-hidden="true"></span>' +
        '<div class="pause-head">' +
          '<div>' +
            '<div class="modal-kicker">Visita en pausa · ' + def.kicker + '</div>' +
            '<h2 class="modal-title">Un momento en el museo</h2>' +
          '</div>' +
          '<div class="briefing-index" aria-hidden="true">PAUSA</div>' +
        '</div>' +
        '<p class="plaque-text">La serpiente espera. Continúa cuando quieras.</p>' +
        '<div class="pause-stats">' +
          '<span class="stat-chip">Puntos <b>' + game.score + '</b></span>' +
          '<span class="stat-chip">Vidas <b>' + game.lives + '</b></span>' +
          '<span class="stat-chip">Sala <b>' + (game.levelIndex + 1) + '/6</b></span>' +
        '</div>' +
        '<div class="pause-ticket-mini" aria-label="Sellos conseguidos">' + stamps + '</div>' +
        '<div class="pause-nav">' +
          '<button class="btn btn--primary" type="button" data-action="pause-resume">Continuar</button>' +
          '<button class="btn btn--secondary" type="button" data-action="pause-restart">Reiniciar sala</button>' +
          '<button class="btn btn--ghost" type="button" data-action="quality" data-quality-label></button>' +
          '<button class="btn btn--ghost" type="button" data-action="pause-menu">Volver al menú</button>' +
        '</div>' +
        '<div class="modal-actions modal-actions--split">' +
          '<button class="btn btn--ghost btn--sound" type="button" data-action="sound"><span aria-hidden="true">♪</span> <span data-sound-label>Silenciar sonido</span></button>' +
          '<span class="briefing-tip">P o Esc para continuar</span>' +
        '</div>';

      this.showScreen('pause');
      this.updateSound(game.sound);
      window.MuseoQuality.apply();
    }
  });
})(window, document);
