/* =========================================================
   engine/input.js — Teclado
   ---------------------------------------------------------
   O resto do jogo nunca olha para teclas específicas, só para
   AÇÕES ("esquerda", "pular"...). Para trocar um controle,
   basta mudar o MAPA abaixo.

   Entrada.segurando('direita') → true enquanto a tecla está pressionada
   Entrada.apertou('pausa')     → true só no quadro em que foi apertada
   ========================================================= */
const Entrada = (function () {
  const MAPA = {
    esquerda:  ['ArrowLeft', 'KeyA'],
    direita:   ['ArrowRight', 'KeyD'],
    cima:      ['ArrowUp', 'KeyW'],
    baixo:     ['ArrowDown', 'KeyS'],
    pular:     ['Space', 'ArrowUp', 'KeyW'],
    atacar:    ['KeyJ', 'Mouse0'],   // J ou clique no jogo
    interagir: ['KeyE'],
    recarregar: ['KeyR'],
    arma1:     ['Digit1', 'Numpad1'],
    arma2:     ['Digit2', 'Numpad2'],
    arma3:     ['Digit3', 'Numpad3'],
    arma4:     ['Digit4', 'Numpad4'],
    pausa:     ['Escape', 'KeyP'],
    debug:     ['F3'],
    proxSala:  ['KeyN'],  // só funcionam com o debug (F3) ligado:
    matarTodos: ['KeyK']  //   N = próxima sala, K = derrota todos os inimigos (teste)
  };

  const teclas = new Set();    // teclas pressionadas agora
  const apertadas = new Set(); // teclas apertadas neste quadro

  // Teclas que a página NÃO deve processar (rolagem) enquanto se joga
  const BLOQUEAR = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'F3']);

  const api = {
    ativa: false, // o game.js liga durante a partida

    segurando: function (acao) {
      return MAPA[acao].some(function (c) { return teclas.has(c); });
    },
    apertou: function (acao) {
      return MAPA[acao].some(function (c) { return apertadas.has(c); });
    },
    fimDoQuadro: function () { apertadas.clear(); },
    limpar: function () { teclas.clear(); apertadas.clear(); }
  };

  window.addEventListener('keydown', function (e) {
    if (!api.ativa || document.querySelector('.modal.aberto')) return;
    if (BLOQUEAR.has(e.code)) e.preventDefault();
    if (!teclas.has(e.code)) apertadas.add(e.code); // ignora o "auto-repeat"
    teclas.add(e.code);
  });

  // clique do mouse DENTRO do canvas conta como a tecla "Mouse0"
  window.addEventListener('mousedown', function (e) {
    if (!api.ativa || e.button !== 0 || !e.target || e.target.id !== 'canvas-jogo') return;
    if (!teclas.has('Mouse0')) apertadas.add('Mouse0');
    teclas.add('Mouse0');
  });
  window.addEventListener('mouseup', function (e) { if (e.button === 0) teclas.delete('Mouse0'); });

  window.addEventListener('keyup', function (e) { teclas.delete(e.code); });
  window.addEventListener('blur', api.limpar);

  return api;
})();
