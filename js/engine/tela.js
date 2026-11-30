/* =========================================================
   engine/tela.js — Canvas e escala
   ---------------------------------------------------------
   O jogo é desenhado numa resolução pequena (480×270) e o CSS
   amplia o canvas. Com "image-rendering: pixelated" os pixels
   ficam nítidos (visual retrô) e o jogo roda leve no celular.
   Em telas grandes usamos escala INTEIRA (2×, 3×...) para os
   pixels não ficarem tortos.
   ========================================================= */
const Tela = {
  canvas: null,
  ctx: null,
  escala: 1,
  k: 2,                       // multiplicador da resolução interna do canvas
  _pronto: false,

  iniciar: function () {
    if (!this._pronto) {
      this.canvas = document.getElementById('canvas-jogo');
      this.canvas.width = LARGURA_JOGO;
      this.canvas.height = ALTURA_JOGO;
      this.ctx = this.canvas.getContext('2d');
      window.addEventListener('resize', this.ajustar.bind(this));

      // Se o espaço do palco mudar por QUALQUER motivo (título maior, janela, zoom),
      // o canvas é recalculado. Isso evita o canvas "vazar" e ser cortado.
      if (typeof ResizeObserver !== 'undefined') {
        const eu = this;
        new ResizeObserver(function () {
          if (eu._raf) return;
          eu._raf = requestAnimationFrame(function () { eu._raf = null; eu.ajustar(); });
        }).observe(this._palco());
      }
      this._pronto = true;
    }
    this.ctx.imageSmoothingEnabled = false;
    this.ajustar();
  },

  // O "palco" é a área onde o canvas fica (o canvas está dentro de um wrapper do efeito de monitor)
  _palco: function () {
    const c = this.canvas;
    return (c.closest && c.closest('.palco')) || c.parentElement;
  },

  // Calcula o maior tamanho que CABE no palco mantendo a proporção 16:9.
  // Decide também se sobra espaço para os painéis laterais (arsenal e itens).
  ajustar: function () {
    const palco = this._palco();
    const css = getComputedStyle(palco);
    const BORDA = 0;
    const largura = palco.clientWidth - BORDA;
    const altura = palco.clientHeight - (parseFloat(css.paddingTop) || 0) - (parseFloat(css.paddingBottom) || 0) - BORDA;
    if (largura <= 0 || altura <= 0) return;           // tela ainda escondida

    // O canvas ocupa 100% da viewport (sem espaços vazios nas laterais ou embaixo)
    const escala = Math.max(0.5, Math.min(altura / ALTURA_JOGO, largura / LARGURA_JOGO));

    this.escala = escala;
    this.canvas.style.width = largura + 'px';
    this.canvas.style.height = altura + 'px';

    // Resolução interna: o jogo é desenhado em 2× ou 3× e depois reduzido/ampliado só um pouco.
    // Assim os pixels ficam nítidos mesmo quando a escala não é inteira, e o texto não borra.
    const k = Math.min(3, Math.max(2, Math.round(escala)));
    this.k = k;
    if (this.canvas.width !== LARGURA_JOGO * k) {
      this.canvas.width = LARGURA_JOGO * k;
      this.canvas.height = ALTURA_JOGO * k;
    }
    this.ctx.imageSmoothingEnabled = false;
    this.canvas.style.imageRendering = Math.abs(escala / k - 1) < 0.04 ? 'pixelated' : 'auto';
  },

  // Lê a cor da fase (--cor-fase) definida no CSS, para o canvas usar a mesma
  corDaFase: function () {
    const cor = getComputedStyle(document.getElementById('tela-jogo')).getPropertyValue('--cor-fase').trim();
    return cor || '#00e5ff';
  }
};
