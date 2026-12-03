/* Interfaz: referencias al documento */
(function (window, document) {
  'use strict';



  var UI = {
    game: null,
    els: {},
    screens: {},
    activeScreen: null,
    infoReturn: 'menu',
    currentInfo: null,
    _briefStart: null,
    _mythStart: null,
    _justNext: null,
    _completeNext: null,
    _confirmYes: null,
    _toastTimer: null,
    _flashTimer: null,
    _lastHud: '',
    _lastMini: '',

    init: function (game) {
      this.game = game;
      var $ = function (id) { return document.getElementById(id); };
      this.els = {
        app: $('app'),
        boardFrame: $('boardFrame'),
        canvas: $('gameCanvas'),
        flashEl: $('flashEl'),
        toastEl: $('toastEl'),
        confettiLayer: $('confettiLayer'),
        powerBadge: $('powerBadge'),
        powerIcon: $('powerIcon'),
        powerName: $('powerName'),
        powerTime: $('powerTime'),
        powerProgress: $('powerProgress'),
        wordBurst: $('wordBurst'),
        asciiBanner: $('asciiBanner'),
        asciiLabel: $('asciiLabel'),
        hud: $('hud'),
        hudLives: $('hudLives'),
        hudScore: $('hudScore'),
        hudRoom: $('hudRoom'),
        hudTitle: $('hudTitle'),
        hudBoss: $('hudBoss'),
        hudBossText: $('hudBossText'),
        hudNext: $('hudNext'),
        hudExtra: $('hudExtra'),
        panelKicker: $('panelKicker'),
        panelTitle: $('panelTitle'),
        panelText: $('panelText'),
        panelObjective: $('panelObjective'),
        miniDiagram: $('miniDiagram'),
        mainTicket: $('mainTicket'),
        ticketStrip: $('ticketStrip'),
        museumMap: $('museumMap'),
        menuProgress: $('menuProgress'),
        menuScore: $('menuScore'),
        btnContinue: $('btnContinue'),
        btnPlay: $('btnPlay'),
        btnSound: $('btnSound'),
        btnPause: $('btnPause'),
        btnRestart: $('btnRestart'),
        brandHome: $('brandHome'),
        screenBriefing: $('briefingCard'),
        screenPause: $('pauseCard'),
        screenGameOver: $('gameOverCard'),
        screenComplete: $('completeCard'),
        screenMyth: $('mythCard'),
        screenJustification: $('justificationCard'),
        screenVictory: $('victoryCard'),
        screenConfirm: $('confirmCard'),
        quizCard: $('quizCard')
      };

      document.querySelectorAll('[data-screen]').forEach(function (s) {
        UI.screens[s.getAttribute('data-screen')] = s;
      });

      this.bindEvents();
      this.updateSound(game.sound);
      this.setPlayMode(false);
    }
  };

  window.MuseoUI = UI;
})(window, document);
