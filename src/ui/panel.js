/* Boleto y panel lateral */
(function (window, document) {
  'use strict';

  var UI = window.MuseoUI;
  var SHORT_NAMES = window.MuseoUIData.SHORT_NAMES;

  Object.assign(UI, {
    /* ---------------- Boleto / mini diagrama ---------------- */

    stampChips: function (stamps, current) {
      var defs = this.game.defs;
      return defs.map(function (def, i) {
        var done = stamps.indexOf(i) !== -1;
        return '<span class="mini-dot' + (done ? ' is-done' : (i === current ? ' is-next' : '')) + '" title="' + def.kicker + ': ' + (done ? 'sellada' : 'pendiente') + '">' + (done ? '✓' : i + 1) + '</span>';
      }).join('');
    },

    renderTicket: function (stamps, current) {
      var defs = this.game.defs;
      var slots = defs.map(function (def, i) {
        var done = stamps.indexOf(i) !== -1;
        var currentCls = i === current ? ' is-current' : '';
        return '<div class="stamp-slot' + (done ? ' is-done' : '') + currentCls + '" aria-label="' + def.kicker + ': ' + (done ? 'sellada' : 'sin sello') + '">' +
          '<span class="slot-number">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
          '<span class="slot-name">' + SHORT_NAMES[i] + '</span>' +
          (done ? '<span class="stamp-mark" aria-hidden="true">✓</span>' : '') +
          '</div>';
      }).join('');

      this.els.mainTicket.innerHTML =
        '<div class="ticket-head"><span>Boleto de museo</span><span>Nº 006</span></div>' +
        '<div class="ticket-sub">Válido para 6 salas · ' + stamps.length + '/6 sellos</div>' +
        '<div class="ticket-grid">' + slots + '</div>' +
        '<div class="ticket-foot"><span>Museo de la Inteligencia Espacial</span><span>Consérvese</span></div>';

      this.els.ticketStrip.innerHTML = '<span>SELLOS</span>' + defs.map(function (def, i) {
        var done = stamps.indexOf(i) !== -1;
        return '<span class="mobile-stamp' + (done ? ' is-done' : (i === current ? ' is-current' : '')) + '" aria-label="' + def.kicker + '">' + (done ? '✓' : i + 1) + '</span>';
      }).join('');
    },

    updateRoomPanel: function (game) {
      var def = game.level.def;
      document.body.setAttribute('data-room', String(game.levelIndex + 1));
      this.els.panelKicker.textContent = def.kicker;
      this.els.panelTitle.textContent = def.title;
      this.els.panelText.textContent = def.plaque;
      this.els.panelObjective.textContent = def.objective;
      this.renderTicket(game.stamps, game.levelIndex);
      this.updateHUD(game);
    },

    renderMini: function (game) {
      var level = game.level;
      if (!level) return;
      var info = level.getMiniInfo ? level.getMiniInfo() : null;
      if (!info) {
        this.els.miniDiagram.innerHTML = '';
        return;
      }

      var html = '';
      if (info.type === 'sequence') {
        html = '<div class="mini-title">Orden de observación</div><div class="mini-row">';
        for (var i = 1; i <= 9; i++) {
          html += '<span class="mini-dot' + (i < info.next ? ' is-done' : i === info.next ? ' is-next' : '') + '">' + (i < info.next ? '✓' : i) + '</span>';
        }
        html += '</div><div class="mini-light">Manzanas correctas: ' + Math.min(info.next - 1, 9) + '/9</div>';
      } else if (info.type === 'route') {
        html = '<div class="mini-title">Ruta mental</div><div class="mini-row">';
        for (var m = 1; m <= 3; m++) {
          html += '<span class="mini-dot' + (info.next > m ? ' is-done' : info.next === m ? ' is-next' : '') + '">' + m + '</span>';
        }
        html += '<span class="mini-dot' + (info.stage === 'silhouette' ? ' is-next' : info.stage === 'done' ? ' is-done' : '') + '">?</span></div>';
        html += '<div class="mini-light">' + (info.stage === 'silhouette' ? 'Busca la silueta de la manzana.' : info.stage === 'done' ? '¡Manzana imaginada!' : 'Recuerda la ruta que viste.') + '</div>';
      } else if (info.type === 'pieces') {
        html = '<div class="mini-title">Cuaderno de Leonardo</div><div class="mini-row">';
        for (var k = 1; k <= 5; k++) {
          html += '<span class="mini-dot' + (k <= info.assembled ? ' is-done' : k === info.next ? ' is-next' : '') + '">' + (k <= info.assembled ? '✓' : k) + '</span>';
        }
        html += '</div><div class="mini-row" style="margin-top:6px">';
        for (var nb = 1; nb <= (info.notebooksTotal || 3); nb++) {
          html += '<span class="mini-dot' + (nb <= info.notebooks ? ' is-done' : '') + '">' + (nb <= info.notebooks ? '✓' : 'N') + '</span>';
        }
        html += '</div><div class="mini-light">Piezas unidas: ' + info.assembled + '/5 · Cuadernos: ' + info.notebooks + '/' + (info.notebooksTotal || 3) + (info.avionReady ? ' · Avión listo' : '') + '</div>';
      } else if (info.type === 'plan') {
        var roomNames = ['Sala', 'Cocina', 'Dorm.', 'Jardín'];
        var order = [1, 2, 3, 4];
        html = '<div class="mini-title">Plano de bolsillo · llaves</div><div class="mini-plan">';
        order.forEach(function (n, i) {
          var cls = info.next > n ? ' is-done' : info.next === n ? ' is-next' : '';
          html += '<div class="mini-room' + cls + '">' + roomNames[i] + ' · ' + n + '</div>';
        });
        html += '</div><div class="mini-light ' + (info.lightOn ? 'is-on' : 'is-off') + '">Ventana: ' + (info.lightOn ? 'luz encendida' : 'luz apagada') + '</div>';
      } else if (info.type === 'phases') {
        var labels = ['Mapa', 'Compuertas', 'Profesiones'];
        html = '<div class="mini-title">Tres fases de la visita</div><div class="mini-row">';
        labels.forEach(function (label, i) {
          html += '<span class="mini-dot' + (i < info.phase ? ' is-done' : i === info.phase ? ' is-next' : '') + '">' + (i < info.phase ? '✓' : i + 1) + '</span>';
          html += '<span class="mini-light" style="margin-right:6px">' + label + '</span>';
        });
        html += '</div>';
      } else if (info.type === 'myths') {
        html = '<div class="mini-title">Sellos del Guardián</div><div class="mini-row">';
        for (var s = 0; s < 4; s++) {
          html += '<span class="mini-dot' + (s < info.defeated ? ' is-broken' : s === info.phase ? ' is-next' : '') + '">' + (s < info.defeated ? '×' : s + 1) + '</span>';
        }
        html += '</div><div class="mini-light">Mitos derrotados: ' + info.defeated + '/4</div>';
      }

      this.els.miniDiagram.innerHTML = html;
    }
  });
})(window, document);
