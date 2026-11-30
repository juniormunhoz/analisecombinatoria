/* =========================================================
   engine/loop.js — Game loop com passo de tempo FIXO
   ---------------------------------------------------------
   • atualizar(dt) roda sempre com dt = 1/60 s, não importa se o
     monitor é 60 Hz, 144 Hz ou se o PC travou um pouco. Assim a
     física se comporta igual em qualquer máquina.
   • desenhar() roda uma vez por quadro do monitor.
   ========================================================= */
const Loop = (function () {
  let rodando = false;
  let ultimo = 0;
  let acumulado = 0;
  let idFrame = null;
  let aoAtualizar = null;
  let aoDesenhar = null;
  let contaQuadros = 0;
  let marcaFps = 0;

  const api = { fps: 0 };

  function quadro(agora) {
    if (!rodando) return;
    idFrame = requestAnimationFrame(quadro);

    let delta = (agora - ultimo) / 1000;
    ultimo = agora;
    if (delta > 0.25) delta = 0.25; // voltou de uma aba parada? não "recupera" tudo de uma vez
    acumulado += delta;

    while (acumulado >= PASSO_FIXO) {
      aoAtualizar(PASSO_FIXO);
      Entrada.fimDoQuadro();
      acumulado -= PASSO_FIXO;
    }

    aoDesenhar();

    // contador de FPS (atualiza a cada 0,5 s)
    contaQuadros++;
    if (agora - marcaFps >= 500) {
      api.fps = Math.round(contaQuadros * 1000 / (agora - marcaFps));
      contaQuadros = 0;
      marcaFps = agora;
    }
  }

  api.iniciar = function (atualizar, desenhar) {
    api.parar();
    aoAtualizar = atualizar;
    aoDesenhar = desenhar;
    rodando = true;
    acumulado = 0;
    ultimo = performance.now();
    marcaFps = ultimo;
    contaQuadros = 0;
    Entrada.limpar();
    Entrada.ativa = true;
    idFrame = requestAnimationFrame(quadro);
  };

  api.parar = function () {
    rodando = false;
    Entrada.ativa = false;
    if (idFrame !== null) cancelAnimationFrame(idFrame);
    idFrame = null;
  };

  return api;
})();
